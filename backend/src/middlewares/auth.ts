import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthUser {
  id: number;
  email: string;
  role: 'CANDIDATE' | 'RECRUITER' | 'ADMIN';
  full_name: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export function verifyToken(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.accessToken || req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    res.status(401).json({ message: 'Chưa đăng nhập' });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret) as AuthUser;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Phiên đăng nhập hết hạn hoặc không hợp lệ' });
  }
}

export function requireRole(...roles: Array<'CANDIDATE' | 'RECRUITER' | 'ADMIN'>) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ message: 'Chưa đăng nhập' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này' });
      return;
    }
    next();
  };
}
