import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/auth';

export async function sendConnection(req: AuthRequest, res: Response) {
  try {
    const { candidate_id, cv_id, message, offered_position } = req.body;
    if (!candidate_id || !cv_id || !message) {
      res.status(400).json({ message: 'Thiếu thông tin lời mời kết nối' });
      return;
    }

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO talent_connections (recruiter_id, candidate_id, cv_id, message, offered_position)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user!.id, Number(candidate_id), Number(cv_id), message, offered_position || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Đã gửi lời mời kết nối tới ứng viên' });
  } catch (err) {
    console.error('sendConnection error:', err);
    res.status(500).json({ message: 'Lỗi gửi lời mời kết nối' });
  }
}

export async function getMyConnections(req: AuthRequest, res: Response) {
  try {
    if (req.user!.role === 'RECRUITER') {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT tc.*, u.full_name AS candidate_name, c.title AS cv_title
         FROM talent_connections tc
         JOIN users u ON tc.candidate_id = u.id
         JOIN cvs c ON tc.cv_id = c.id
         WHERE tc.recruiter_id = ?
         ORDER BY tc.created_at DESC`,
        [req.user!.id]
      );
      res.json({ connections: rows });
    } else {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT tc.*, u.full_name AS recruiter_name, comp.name AS company_name, comp.logo_url AS company_logo, c.title AS cv_title
         FROM talent_connections tc
         JOIN users u ON tc.recruiter_id = u.id
         LEFT JOIN companies comp ON comp.recruiter_id = u.id
         JOIN cvs c ON tc.cv_id = c.id
         WHERE tc.candidate_id = ?
         ORDER BY tc.created_at DESC`,
        [req.user!.id]
      );
      res.json({ connections: rows });
    }
  } catch (err) {
    console.error('getMyConnections error:', err);
    res.status(500).json({ message: 'Lỗi tải danh sách kết nối' });
  }
}

export async function respondConnection(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!['ACCEPTED', 'DECLINED'].includes(status)) {
      res.status(400).json({ message: 'Trạng thái không hợp lệ' });
      return;
    }

    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE talent_connections SET status = ? WHERE id = ? AND candidate_id = ?',
      [status, id, req.user!.id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Không tìm thấy lời mời kết nối' });
      return;
    }
    res.json({ message: 'Đã phản hồi lời mời kết nối' });
  } catch (err) {
    console.error('respondConnection error:', err);
    res.status(500).json({ message: 'Lỗi phản hồi lời mời' });
  }
}
