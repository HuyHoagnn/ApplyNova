import { Response } from 'express';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/auth';

export async function applyToJob(req: AuthRequest, res: Response) {
  try {
    const { job_id, cv_id, cover_letter, consent_accepted } = req.body;
    if (!job_id || !cv_id) {
      res.status(400).json({ message: 'Vui lòng chọn CV để ứng tuyển' });
      return;
    }

    // Quy tắc V07: Đồng ý xử lý dữ liệu cá nhân là bắt buộc
    if (!consent_accepted) {
      res.status(400).json({ message: 'Cần đồng ý xử lý dữ liệu cá nhân theo chính sách để tiếp tục' });
      return;
    }

    // Quy tắc V06: Chỉ tin tuyển dụng đang mở
    const jobRes = await pool.query('SELECT id, status FROM jobs WHERE id = $1', [Number(job_id)]);
    if (jobRes.rows.length === 0) {
      res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng' });
      return;
    }
    if (jobRes.rows[0].status !== 'OPEN') {
      res.status(400).json({ message: 'Tin tuyển dụng không còn nhận hồ sơ' });
      return;
    }

    const cvs = await pool.query(
      'SELECT * FROM cvs WHERE id = $1 AND user_id = $2',
      [Number(cv_id), req.user!.id]
    );
    if (cvs.rows.length === 0) {
      res.status(404).json({ message: 'Không tìm thấy CV' });
      return;
    }

    // Quy tắc V05: Không được nộp trùng cùng vị trí khi đang hoạt động
    const existing = await pool.query(
      'SELECT id FROM applications WHERE job_id = $1 AND candidate_id = $2',
      [Number(job_id), req.user!.id]
    );
    if (existing.rowCount) {
      res.status(409).json({ message: 'Bạn đã có hồ sơ cho vị trí này rồi' });
      return;
    }

    const cvSnapshot = {
      title: cvs.rows[0].title,
      target_position: cvs.rows[0].target_position,
      experience_years: cvs.rows[0].experience_years,
      skills: cvs.rows[0].skills,
      cv_data: cvs.rows[0].cv_data,
    };

    const result = await pool.query<{ id: number }>(
      `INSERT INTO applications (job_id, candidate_id, cv_id, cv_snapshot, cover_letter)
       VALUES ($1, $2, $3, $4::jsonb, $5)
       RETURNING id`,
      [Number(job_id), req.user!.id, Number(cv_id), JSON.stringify(cvSnapshot), cover_letter || null]
    );
    const appId = result.rows[0].id;
    const applicationCode = `APP${String(appId).padStart(3, '0')}`;
    res.status(201).json({
      id: appId,
      application_code: applicationCode,
      status: 'PENDING',
      message: `Ứng tuyển thành công! Mã hồ sơ của bạn là ${applicationCode}`,
    });
  } catch (err) {
    console.error('applyToJob error:', err);
    res.status(500).json({ message: 'Lỗi khi nộp đơn ứng tuyển' });
  }
}

export async function getMyApplications(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query(
      `SELECT a.*, j.title AS job_title, j.location AS job_location, j.work_type,
              c.name AS company_name, c.logo_url AS company_logo
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE a.candidate_id = $1
       ORDER BY a.applied_at DESC`,
      [req.user!.id]
    );
    res.json({ applications: result.rows });
  } catch (err) {
    console.error('getMyApplications error:', err);
    res.status(500).json({ message: 'Lỗi tải lịch sử ứng tuyển' });
  }
}

export async function getJobApplications(req: AuthRequest, res: Response) {
  try {
    const jobId = Number(req.params.jobId);
    const result = await pool.query(
      `SELECT a.*, u.full_name AS candidate_name, u.email AS candidate_email, u.avatar_url
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       JOIN users u ON a.candidate_id = u.id
       WHERE a.job_id = $1 AND c.recruiter_id = $2
       ORDER BY a.applied_at DESC`,
      [jobId, req.user!.id]
    );
    res.json({ applications: result.rows });
  } catch (err) {
    console.error('getJobApplications error:', err);
    res.status(500).json({ message: 'Lỗi tải danh sách ứng viên' });
  }
}

export async function updateApplicationStatus(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!['PENDING', 'VIEWED', 'INTERVIEW', 'REJECTED', 'OFFERED'].includes(status)) {
      res.status(400).json({ message: 'Trạng thái không hợp lệ' });
      return;
    }

    const result = await pool.query(
      `UPDATE applications a
       SET status = $1
       FROM jobs j, companies c
       WHERE a.job_id = j.id AND j.company_id = c.id
         AND a.id = $2 AND c.recruiter_id = $3`,
      [status, id, req.user!.id]
    );
    if (result.rowCount === 0) {
      res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển' });
      return;
    }
    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (err) {
    console.error('updateApplicationStatus error:', err);
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái đơn' });
  }
}
