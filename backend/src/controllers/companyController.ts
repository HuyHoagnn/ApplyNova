import { Request, Response } from 'express';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/auth';

export async function listCompanies(_req: Request, res: Response) {
  try {
    const result = await pool.query(
      `SELECT c.*, COUNT(j.id) AS open_jobs_count
       FROM companies c
       LEFT JOIN jobs j ON j.company_id = c.id AND j.status = 'OPEN'
       GROUP BY c.id
       ORDER BY c.is_verified DESC, open_jobs_count DESC`
    );
    res.json({ companies: result.rows });
  } catch (err) {
    console.error('listCompanies error:', err);
    res.status(500).json({ message: 'Lỗi tải danh sách công ty' });
  }
}

export async function getCompanyById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const companies = await pool.query('SELECT * FROM companies WHERE id = $1', [id]);
    if (companies.rows.length === 0) {
      res.status(404).json({ message: 'Không tìm thấy công ty' });
      return;
    }
    const jobs = await pool.query(
      "SELECT * FROM jobs WHERE company_id = $1 AND status = 'OPEN' ORDER BY created_at DESC",
      [id]
    );
    res.json({ company: companies.rows[0], jobs: jobs.rows });
  } catch (err) {
    console.error('getCompanyById error:', err);
    res.status(500).json({ message: 'Lỗi tải thông tin công ty' });
  }
}

export async function getMyCompany(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query(
      'SELECT * FROM companies WHERE recruiter_id = $1',
      [req.user!.id]
    );
    res.json({ company: result.rows[0] || null });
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

    const existing = await pool.query<{ id: number }>(
      'SELECT id FROM companies WHERE recruiter_id = $1',
      [req.user!.id]
    );
    const result = await pool.query<{ id: number }>(
      `INSERT INTO companies (recruiter_id, name, logo_url, website, location, company_size, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (recruiter_id) DO UPDATE
       SET name = EXCLUDED.name, logo_url = EXCLUDED.logo_url, website = EXCLUDED.website,
           location = EXCLUDED.location, company_size = EXCLUDED.company_size,
           description = EXCLUDED.description
       RETURNING id`,
      [req.user!.id, name, logo_url || null, website || null, location || null, company_size || null, description || null]
    );
    res.status(existing.rowCount ? 200 : 201).json({
      id: result.rows[0].id,
      message: existing.rowCount ? 'Cập nhật hồ sơ công ty thành công' : 'Tạo hồ sơ công ty thành công',
    });
  } catch (err) {
    console.error('upsertMyCompany error:', err);
    res.status(500).json({ message: 'Lỗi lưu hồ sơ công ty' });
  }
}
