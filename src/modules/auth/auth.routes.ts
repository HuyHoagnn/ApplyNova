import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { z } from "zod";
import { pool } from "../../config/db";
import { env } from "../../config/env";

export const authRoutes = Router();

const credentialsSchema = z.object({
  email: z.string().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128),
});

const registerSchema = credentialsSchema.extend({
  role: z.enum(["candidate", "recruiter"]).default("candidate"),
  full_name: z.string().trim().min(1).max(150),
  phone: z.string().trim().max(30).optional(),
  company_name: z.string().trim().max(200).optional(),
});

function isDuplicateEmailError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error
    && error.code === "ER_DUP_ENTRY";
}

function createToken(id: string, role: string): string {
  return jwt.sign({ role }, env.JWT_SECRET, { subject: id, expiresIn: "12h" });
}

authRoutes.post("/register", async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(input.password, 12);
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO users (email, password_hash, role, full_name, phone, company_name)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        input.email,
        passwordHash,
        input.role,
        input.full_name,
        input.phone ?? null,
        input.company_name ?? null,
      ],
    );
    const id = String(result.insertId);
    res.status(201).json({
      user: {
        id,
        email: input.email,
        role: input.role,
        full_name: input.full_name,
        phone: input.phone ?? null,
        company_name: input.company_name ?? null,
      },
      token: createToken(id, input.role),
    });
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      res.status(409).json({ message: "Email is already registered" });
      return;
    }
    next(error);
  }
});

authRoutes.post("/login", async (req, res, next) => {
  try {
    const input = credentialsSchema.parse(req.body);
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, email, password_hash, role, full_name, phone, company_name, is_active
       FROM users WHERE email = ? LIMIT 1`,
      [input.email],
    );
    const user = rows[0];
    if (!user || !user.is_active || !(await bcrypt.compare(input.password, user.password_hash))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const id = String(user.id);
    res.json({
      user: {
        id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        phone: user.phone,
        company_name: user.company_name,
      },
      token: createToken(id, user.role),
    });
  } catch (error) {
    next(error);
  }
});
