import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { z } from "zod";
import { pool } from "../../config/db";
import { requireAuth, requireRole } from "../../middleware/auth";
import { HttpError } from "../../middleware/errors";

export const cvRoutes = Router();
cvRoutes.use(requireAuth);

const uploadDirectory = path.resolve(process.cwd(), "uploads");
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const accepted =
      (extension === ".pdf" && file.mimetype === "application/pdf")
      || (
        extension === ".docx"
        && file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
    if (accepted) {
      callback(null, true);
    } else {
      callback(new HttpError(400, "Only PDF and DOCX files are accepted"));
    }
  },
});

const builderSchema = z.object({
  title: z.string().trim().min(1).max(200),
  template_code: z.string().trim().max(50).optional(),
  cv_content: z.record(z.string(), z.unknown()),
  target_position: z.string().trim().max(200).optional(),
  experience_years: z.number().min(0).max(99.9).default(0),
  expected_salary: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional(),
  location: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().min(1).max(80)).max(100).default([]),
});

cvRoutes.get("/", requireRole("candidate"), async (req, res, next) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, title, source_type, template_code, cv_content, file_url,
              file_name, file_size_bytes, target_position, experience_years,
              expected_salary, location, skills, is_public, created_at, updated_at
       FROM cvs WHERE user_id = ? ORDER BY updated_at DESC`,
      [req.user!.id],
    );
    res.json({ items: rows });
  } catch (error) {
    next(error);
  }
});

cvRoutes.post("/builder", requireRole("candidate"), async (req, res, next) => {
  try {
    const input = builderSchema.parse(req.body);
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO cvs
         (user_id, title, source_type, template_code, cv_content, target_position,
          experience_years, expected_salary, location, skills)
       VALUES (?, ?, 'builder', ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user!.id,
        input.title,
        input.template_code ?? null,
        JSON.stringify(input.cv_content),
        input.target_position ?? null,
        input.experience_years,
        input.expected_salary ?? null,
        input.location ?? null,
        JSON.stringify(input.skills),
      ],
    );
    res.status(201).json({ id: String(result.insertId), ...input, source_type: "builder", is_public: 0 });
  } catch (error) {
    next(error);
  }
});

cvRoutes.post("/upload", requireRole("candidate"), upload.single("file"), async (req, res, next) => {
  let savedPath: string | undefined;
  try {
    const file = req.file;
    if (!file) throw new HttpError(400, "A PDF or DOCX file is required");

    const extension = path.extname(file.originalname).toLowerCase();
    const isPdf = extension === ".pdf" && file.buffer.subarray(0, 5).toString() === "%PDF-";
    const isDocx = extension === ".docx"
      && file.buffer[0] === 0x50
      && file.buffer[1] === 0x4b
      && file.buffer[2] === 0x03
      && file.buffer[3] === 0x04;
    if (!isPdf && !isDocx) {
      throw new HttpError(400, "File contents do not match a supported PDF or DOCX file");
    }

    const title = z.string().trim().min(1).max(200).parse(req.body.title);
    const fileKey = `${randomUUID()}${extension}`;
    await mkdir(uploadDirectory, { recursive: true });
    savedPath = path.join(uploadDirectory, fileKey);
    await writeFile(savedPath, file.buffer, { flag: "wx" });

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO cvs
         (user_id, title, source_type, file_url, file_key, file_name, file_size_bytes)
       VALUES (?, ?, 'uploaded', ?, ?, ?, ?)`,
      [
        req.user!.id,
        title,
        `/api/cvs/${fileKey}/file`,
        fileKey,
        path.basename(file.originalname),
        file.size,
      ],
    );
    res.status(201).json({
      id: String(result.insertId),
      title,
      source_type: "uploaded",
      file_url: `/api/cvs/${fileKey}/file`,
      file_name: path.basename(file.originalname),
      file_size_bytes: file.size,
      is_public: 0,
    });
  } catch (error) {
    if (savedPath) {
      try {
        await unlink(savedPath);
      } catch (cleanupError) {
        console.error("Failed to remove CV upload after request failure:", cleanupError);
      }
    }
    next(error);
  }
});

cvRoutes.patch("/:id/publish", requireRole("candidate"), async (req, res, next) => {
  try {
    const id = z.string().regex(/^\d+$/).parse(req.params.id);
    const { is_public } = z.object({ is_public: z.boolean() }).parse(req.body);
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE cvs SET is_public = ? WHERE id = ? AND user_id = ?`,
      [is_public ? 1 : 0, id, req.user!.id],
    );
    if (result.affectedRows === 0) {
      const [existing] = await pool.execute<RowDataPacket[]>(
        "SELECT id FROM cvs WHERE id = ? AND user_id = ?",
        [id, req.user!.id],
      );
      if (existing.length === 0) throw new HttpError(404, "CV not found");
    }
    res.json({ id, is_public });
  } catch (error) {
    next(error);
  }
});

cvRoutes.get("/:fileKey/file", async (req, res, next) => {
  try {
    const fileKey = z.string().regex(/^[a-f0-9-]{36}\.(pdf|docx)$/).parse(req.params.fileKey);
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, user_id, file_key, file_name FROM cvs
       WHERE file_key = ? AND source_type = 'uploaded' LIMIT 1`,
      [fileKey],
    );
    const cv = rows[0];
    if (!cv) throw new HttpError(404, "CV file not found");

    const isOwner = String(cv.user_id) === req.user!.id;
    let hasConnection = false;
    if (!isOwner && req.user!.role === "recruiter") {
      const [connections] = await pool.execute<RowDataPacket[]>(
        `SELECT id FROM connections
         WHERE cv_id = ? AND recruiter_id = ?
           AND status IN ('accepted', 'interviewing', 'hired')
         LIMIT 1`,
        [cv.id, req.user!.id],
      );
      hasConnection = connections.length > 0;
    }
    if (!isOwner && !hasConnection) throw new HttpError(403, "CV file access is not authorized");

    const diskFileKey = path.basename(String(cv.file_key));
    res.download(path.join(uploadDirectory, diskFileKey), path.basename(String(cv.file_name)));
  } catch (error) {
    next(error);
  }
});
