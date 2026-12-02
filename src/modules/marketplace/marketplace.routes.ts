import { Router } from "express";
import type { RowDataPacket } from "mysql2";
import { pool } from "../../config/db";
import { requireAuth, requireRole } from "../../middleware/auth";
import { z } from "zod";

export const marketplaceRoutes = Router();
marketplaceRoutes.use(requireAuth, requireRole("recruiter"));

const querySchema = z.object({
  q: z.string().trim().max(200).optional(),
  location: z.string().trim().max(120).optional(),
  target_position: z.string().trim().max(200).optional(),
  skill: z.string().trim().min(1).max(80).optional(),
  experience_min: z.coerce.number().min(0).optional(),
  experience_max: z.coerce.number().min(0).optional(),
  salary_max: z.coerce.number().int().nonnegative().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
}).refine(
  (value) => value.experience_min === undefined
    || value.experience_max === undefined
    || value.experience_min <= value.experience_max,
  { path: ["experience_max"], message: "Must be greater than or equal to experience_min" },
);

marketplaceRoutes.get("/cvs", async (req, res, next) => {
  try {
    const input = querySchema.parse(req.query);
    const values: (string | number)[] = [];
    const filters = ["c.is_public = 1", "u.role = 'candidate'", "u.is_active = 1"];
    const addFilter = (sql: string, ...parameters: (string | number)[]) => {
      filters.push(sql);
      values.push(...parameters);
    };

    if (input.q) {
      const term = `%${input.q}%`;
      addFilter(
        `(c.title LIKE ? OR c.target_position LIKE ? OR
          CAST(c.cv_content AS CHAR) LIKE ? OR CAST(c.skills AS CHAR) LIKE ?)`,
        term, term, term, term,
      );
    }
    if (input.location) addFilter("c.location LIKE ?", `%${input.location}%`);
    if (input.target_position) addFilter("c.target_position LIKE ?", `%${input.target_position}%`);
    if (input.skill) addFilter("JSON_CONTAINS(c.skills, JSON_QUOTE(?))", input.skill);
    if (input.experience_min !== undefined) addFilter("c.experience_years >= ?", input.experience_min);
    if (input.experience_max !== undefined) addFilter("c.experience_years <= ?", input.experience_max);
    if (input.salary_max !== undefined) addFilter("(c.expected_salary IS NULL OR c.expected_salary <= ?)", input.salary_max);

    const offset = (input.page - 1) * input.limit;
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT c.id AS cv_id, c.title, c.source_type, c.template_code, c.cv_content,
              c.file_url, c.file_name, c.target_position, c.experience_years,
              c.expected_salary, c.location, c.skills, c.updated_at,
              u.id AS candidate_id, u.full_name
       FROM cvs c
       JOIN users u ON u.id = c.user_id
       WHERE ${filters.join(" AND ")}
       ORDER BY c.updated_at DESC, c.id DESC
       LIMIT ? OFFSET ?`,
      [...values, input.limit, offset],
    );
    const [[count]] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total
       FROM cvs c JOIN users u ON u.id = c.user_id
       WHERE ${filters.join(" AND ")}`,
      values,
    );
    res.json({
      items: rows,
      pagination: { page: input.page, limit: input.limit, total: Number(count.total) },
    });
  } catch (error) {
    next(error);
  }
});
