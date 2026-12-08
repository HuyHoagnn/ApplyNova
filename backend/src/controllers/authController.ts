import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { QueryResultRow } from 'pg';
import { pool } from '../config/db';
import { env } from '../config/env';
import { AuthRequest, AuthUser } from '../middlewares/auth';

interface UserRow extends QueryResultRow {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  role: AuthUser['role'];
  avatar_url?: string | null;
}

function signTokens(user: AuthUser) {
  const accessToken = jwt.sign(user, env.jwtAccessSecret, { expiresIn: '2h' });
  const refreshToken = jwt.sign({ id: user.id }, env.jwtRefreshSecret, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 2 * 60 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function register(req: Request, res: Response) {
  try {
    const { email, password, full_name, role } = req.body;
    if (!email || !password || !full_name) {
      res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });
      return;
    }

    const userRole = role === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount) {
      res.status(409).json({ message: 'Email đã được sử dụng' });
      return;
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await pool.query<{ id: number }>(
      'INSERT INTO users (email, password_hash, full_name, role) VALUES ($1, $2, $3, $4) RETURNING id',
      [email, password_hash, full_name, userRole]
    );

    const user: AuthUser = { id: result.rows[0].id, email, role: userRole, full_name };
    const { accessToken, refreshToken } = signTokens(user);
    setAuthCookies(res, accessToken, refreshToken);

    res.status(201).json({ user });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu' });
      return;
    }

    const result = await pool.query<UserRow>(
      'SELECT id, email, password_hash, full_name, role, avatar_url FROM users WHERE email = $1',
      [email]
    );
    if (result.rows.length === 0) {
      res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
      return;
    }

    const row = result.rows[0];
    const valid = await bcrypt.compare(password, row.password_hash);
    if (!valid) {
      res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
      return;
    }

    const user: AuthUser = {
      id: row.id,
      email: row.email,
      role: row.role,
      full_name: row.full_name,
    };
    const { accessToken, refreshToken } = signTokens(user);
    setAuthCookies(res, accessToken, refreshToken);

    res.json({ user: { ...user, avatar_url: row.avatar_url } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Lỗi máy chủ' });
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.json({ message: 'Đã đăng xuất' });
}

export async function getMe(req: AuthRequest, res: Response) {
  if (!req.user) {
    res.status(401).json({ message: 'Chưa đăng nhập' });
    return;
  }
  const result = await pool.query(
    'SELECT id, email, full_name, avatar_url, role, created_at FROM users WHERE id = $1',
    [req.user.id]
  );
  if (result.rows.length === 0) {
    res.status(404).json({ message: 'Không tìm thấy người dùng' });
    return;
  }
  res.json({ user: result.rows[0] });
}
