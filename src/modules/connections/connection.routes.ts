import { Router } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { z } from "zod";
import { pool } from "../../config/db";
import { requireAuth, requireRole } from "../../middleware/auth";
import { HttpError } from "../../middleware/errors";
import { inTransaction } from "../../utils/transaction";

export const connectionRoutes = Router();
connectionRoutes.use(requireAuth, requireRole("candidate", "recruiter"));

function isDuplicateConnectionError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error
    && error.code === "ER_DUP_ENTRY";
}

connectionRoutes.get("/", async (req, res, next) => {
  try {
    const column = req.user!.role === "candidate" ? "candidate_id" : "recruiter_id";
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT c.*, candidate.full_name AS candidate_name, recruiter.full_name AS recruiter_name
       FROM connections c
       JOIN users candidate ON candidate.id = c.candidate_id
       JOIN users recruiter ON recruiter.id = c.recruiter_id
       WHERE c.${column} = ?
       ORDER BY c.updated_at DESC`,
      [req.user!.id],
    );
    res.json({ items: rows });
  } catch (error) {
    next(error);
  }
});

connectionRoutes.post("/", requireRole("recruiter"), async (req, res, next) => {
  try {
    const input = z.object({
      cv_id: z.string().regex(/^\d+$/),
      job_title_offer: z.string().trim().min(1).max(200),
      message: z.string().trim().max(5000).optional(),
    }).parse(req.body);

    const connection = await inTransaction(async (client) => {
      const [cvRows] = await client.execute<RowDataPacket[]>(
        `SELECT c.*, u.id AS candidate_id
         FROM cvs c JOIN users u ON u.id = c.user_id
         WHERE c.id = ? AND c.is_public = 1 AND u.role = 'candidate' AND u.is_active = 1
         LIMIT 1`,
        [input.cv_id],
      );
      const cv = cvRows[0];
      if (!cv) throw new HttpError(404, "Public CV not found");

      const snapshot = {
        title: cv.title,
        source_type: cv.source_type,
        template_code: cv.template_code,
        cv_content: cv.cv_content,
        file_url: cv.file_url,
        file_name: cv.file_name,
        target_position: cv.target_position,
        experience_years: cv.experience_years,
        expected_salary: cv.expected_salary,
        location: cv.location,
        skills: cv.skills,
      };
      const [result] = await client.execute<ResultSetHeader>(
        `INSERT INTO connections
           (cv_id, candidate_id, recruiter_id, job_title_offer, message, status, cv_snapshot)
         VALUES (?, ?, ?, ?, ?, 'invited', ?)`,
        [
          cv.id,
          cv.candidate_id,
          req.user!.id,
          input.job_title_offer,
          input.message ?? null,
          JSON.stringify(snapshot),
        ],
      );
      await client.execute(
        `INSERT INTO connection_logs (connection_id, changed_by, from_status, to_status)
         VALUES (?, ?, NULL, 'invited')`,
        [result.insertId, req.user!.id],
      );
      return { id: String(result.insertId), ...input, status: "invited", cv_snapshot: snapshot };
    });
    res.status(201).json({ connection });
  } catch (error) {
    if (isDuplicateConnectionError(error)) {
      res.status(409).json({ message: "You have already sent an invitation for this CV" });
      return;
    }
    next(error);
  }
});

connectionRoutes.patch("/:id/respond", requireRole("candidate"), async (req, res, next) => {
  try {
    const id = z.string().regex(/^\d+$/).parse(req.params.id);
    const { status, note } = z.object({
      status: z.enum(["accepted", "declined"]),
      note: z.string().trim().max(2000).optional(),
    }).parse(req.body);
    const connection = await inTransaction(async (client) => {
      const [rows] = await client.execute<RowDataPacket[]>(
        `SELECT status FROM connections
         WHERE id = ? AND candidate_id = ? FOR UPDATE`,
        [id, req.user!.id],
      );
      const current = rows[0];
      if (!current || current.status !== "invited") {
        throw new HttpError(404, "Invitation not found");
      }

      await client.execute(
        `UPDATE connections SET status = ? WHERE id = ?`,
        [status, id],
      );
      await client.execute(
        `INSERT INTO connection_logs (connection_id, changed_by, from_status, to_status, note)
         VALUES (?, ?, 'invited', ?, ?)`,
        [id, req.user!.id, status, note ?? null],
      );
      return { id, status };
    });
    res.json({ connection });
  } catch (error) {
    next(error);
  }
});

connectionRoutes.patch("/:id/status", requireRole("recruiter"), async (req, res, next) => {
  try {
    const id = z.string().regex(/^\d+$/).parse(req.params.id);
    const { status, note } = z.object({
      status: z.enum(["interviewing", "hired", "rejected"]),
      note: z.string().trim().max(2000).optional(),
    }).parse(req.body);
    const connection = await inTransaction(async (client) => {
      const [rows] = await client.execute<RowDataPacket[]>(
        `SELECT status FROM connections
         WHERE id = ? AND recruiter_id = ? FOR UPDATE`,
        [id, req.user!.id],
      );
      const current = rows[0];
      if (!current || !["accepted", "interviewing"].includes(current.status)) {
        throw new HttpError(404, "Accepted connection not found");
      }
      await client.execute("UPDATE connections SET status = ? WHERE id = ?", [status, id]);
      await client.execute(
        `INSERT INTO connection_logs (connection_id, changed_by, from_status, to_status, note)
         VALUES (?, ?, ?, ?, ?)`,
        [id, req.user!.id, current.status, status, note ?? null],
      );
      return { id, status };
    });
    res.json({ connection });
  } catch (error) {
    next(error);
  }
});

connectionRoutes.get("/:id/logs", async (req, res, next) => {
  try {
    const id = z.string().regex(/^\d+$/).parse(req.params.id);
    const [participants] = await pool.execute<RowDataPacket[]>(
      `SELECT id FROM connections
       WHERE id = ? AND (candidate_id = ? OR recruiter_id = ?)`,
      [id, req.user!.id, req.user!.id],
    );
    if (participants.length === 0) throw new HttpError(404, "Connection not found");

    const [logs] = await pool.execute<RowDataPacket[]>(
      `SELECT l.id, l.changed_by, u.full_name AS changed_by_name,
              l.from_status, l.to_status, l.note, l.changed_at
       FROM connection_logs l JOIN users u ON u.id = l.changed_by
       WHERE l.connection_id = ? ORDER BY l.changed_at ASC, l.id ASC`,
      [id],
    );
    res.json({ items: logs });
  } catch (error) {
    next(error);
  }
});
