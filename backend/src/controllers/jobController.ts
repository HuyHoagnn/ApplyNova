import { Request, Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/auth';

export async function listOpenJobs(req: Request, res: Response) {
  try {
    const { q, work_type, location } = req.query;
    let sql = `
      SELECT j.*, c.name AS company_name, c.logo_url AS company_logo, c.location AS company_location, c.is_verified
      FROM jobs j
      JOIN companies c ON j.company_id = c.id
      WHERE j.status = 'OPEN'
    `;
    const params: any[] = [];

    if (q && typeof q === 'string' && q.trim()) {
      sql += ` AND (j.title LIKE ? OR c.name LIKE ? OR j.description LIKE ?)`;
      const like = `%${q.trim()}%`;
      params.push(like, like, like);
    }

    if (work_type && typeof work_type === 'string' && ['ONSITE', 'HYBRID', 'REMOTE'].includes(work_type)) {
      sql += ` AND j.work_type = ?`;
      params.push(work_type);
    }

    if (location && typeof location === 'string' && location.trim()) {
      sql += ` AND j.location LIKE ?`;
      params.push(`%${location.trim()}%`);
    }

    sql += ` ORDER BY j.created_at DESC LIMIT 50`;
    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    res.json({ jobs: rows });
  } catch (err) {
    console.error('listOpenJobs error:', err);
    res.status(500).json({ message: 'Lỗi tải danh sách việc làm' });
  }
}

export async function getJobById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT j.*, c.name AS company_name, c.logo_url AS company_logo, c.website AS company_website,
              c.company_size, c.description AS company_description, c.is_verified
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       WHERE j.id = ?`,
      [id]
    );
    if (rows.length === 0) {
      res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng' });
      return;
    }
    res.json({ job: rows[0] });
  } catch (err) {
    console.error('getJobById error:', err);
    res.status(500).json({ message: 'Lỗi tải chi tiết việc làm' });
  }
}

export async function getMyCompanyJobs(req: AuthRequest, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT j.*, COUNT(a.id) AS application_count
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       LEFT JOIN applications a ON a.job_id = j.id
       WHERE c.recruiter_id = ?
       GROUP BY j.id
       ORDER BY j.created_at DESC`,
      [req.user!.id]
    );
    res.json({ jobs: rows });
  } catch (err) {
    console.error('getMyCompanyJobs error:', err);
    res.status(500).json({ message: 'Lỗi tải tin tuyển dụng của bạn' });
  }
}

export async function createJob(req: AuthRequest, res: Response) {
  try {
    const [companies] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM companies WHERE recruiter_id = ?',
      [req.user!.id]
    );
    if (companies.length === 0) {
      res.status(400).json({ message: 'Vui lòng tạo hồ sơ công ty trước khi đăng tin' });
      return;
    }

    const { title, salary_min, salary_max, currency, location, work_type, description, requirements } = req.body;
    if (!title || !description || !requirements) {
      res.status(400).json({ message: 'Thiếu tiêu đề, mô tả hoặc yêu cầu công việc' });
      return;
    }

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO jobs (company_id, title, salary_min, salary_max, currency, location, work_type, description, requirements)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companies[0].id,
        title,
        salary_min ? Number(salary_min) : null,
        salary_max ? Number(salary_max) : null,
        currency || 'VND',
        location || null,
        work_type || 'ONSITE',
        description,
        requirements,
      ]
    );
    res.status(201).json({ id: result.insertId, message: 'Đăng tin tuyển dụng thành công' });
  } catch (err) {
    console.error('createJob error:', err);
    res.status(500).json({ message: 'Lỗi đăng tin tuyển dụng' });
  }
}

export async function updateJobStatus(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!['OPEN', 'CLOSED'].includes(status)) {
      res.status(400).json({ message: 'Trạng thái không hợp lệ' });
      return;
    }

    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE jobs j
       JOIN companies c ON j.company_id = c.id
       SET j.status = ?
       WHERE j.id = ? AND c.recruiter_id = ?`,
      [status, id, req.user!.id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng' });
      return;
    }
    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (err) {
    console.error('updateJobStatus error:', err);
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái tin' });
  }
}
