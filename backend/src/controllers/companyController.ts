import { Request, Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/auth';

export async function listCompanies(_req: Request, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, COUNT(j.id) AS open_jobs_count
       FROM companies c
       LEFT JOIN jobs j ON j.company_id = c.id AND j.status = 'OPEN'
       GROUP BY c.id
       ORDER BY c.is_verified DESC, open_jobs_count DESC`
    );
    res.json({ companies: rows });
  } catch (err) {
    console.error('listCompanies error:', err);
    res.status(500).json({ message: 'Lỗi tải danh sách công ty' });
  }
}

export async function getCompanyById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const [companies] = await pool.query<RowDataPacket[]>('SELECT * FROM companies WHERE id = ?', [id]);
    if (companies.length === 0) {
      res.status(404).json({ message: 'Không tìm thấy công ty' });
      return;
    }
    const [jobs] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM jobs WHERE company_id = ? AND status = 'OPEN' ORDER BY created_at DESC",
      [id]
    );
    res.json({ company: companies[0], jobs });
  } catch (err) {
    console.error('getCompanyById error:', err);
    res.status(500).json({ message: 'Lỗi tải thông tin công ty' });
  }
}

export async function getMyCompany(req: AuthRequest, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM companies WHERE recruiter_id = ?',
      [req.user!.id]
    );
    res.json({ company: rows[0] || null });
  } catch (err) {
    console.error('getMyCompany error:', err);
    res.status(500).json({ message: 'Lỗi tải hồ sơ công ty' });
  }
}

export async function upsertMyCompany(req: AuthRequest, res: Response) {
  try {
    const { name, logo_url, website, location, company_size, description } = req.body;
    if (!name) {
      res.status(400).json({ message: 'Tên công ty là bắt buộc' });
      return;
    }

    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM companies WHERE recruiter_id = ?',
      [req.user!.id]
    );

    if (existing.length > 0) {
      await pool.query(
        `UPDATE companies SET name = ?, logo_url = ?, website = ?, location = ?, company_size = ?, description = ?
         WHERE recruiter_id = ?`,
        [name, logo_url || null, website || null, location || null, company_size || null, description || null, req.user!.id]
      );
      res.json({ id: existing[0].id, message: 'Cập nhật hồ sơ công ty thành công' });
    } else {
      const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO companies (recruiter_id, name, logo_url, website, location, company_size, description)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [req.user!.id, name, logo_url || null, website || null, location || null, company_size || null, description || null]
      );
      res.status(201).json({ id: result.insertId, message: 'Tạo hồ sơ công ty thành công' });
    }
  } catch (err) {
    console.error('upsertMyCompany error:', err);
    res.status(500).json({ message: 'Lỗi lưu hồ sơ công ty' });
  }
}
