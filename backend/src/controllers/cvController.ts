import { Request, Response } from 'express';
import { pool } from '../config/db';
import { AuthRequest } from '../middlewares/auth';

export async function getPublicTalents(req: Request, res: Response) {
  try {
    const { q, skill, minExp } = req.query;
    let sql = `
      SELECT c.id, c.user_id, c.title, c.target_position, c.experience_years,
             c.skills, c.cv_data, c.template_id, c.view_count, c.updated_at,
             u.full_name, u.avatar_url
      FROM cvs c
      JOIN users u ON c.user_id = u.id
      WHERE c.is_public = TRUE
    `;
    const params: unknown[] = [];

    if (q && typeof q === 'string' && q.trim()) {
      sql += ` AND (c.title ILIKE $${params.length + 1} OR c.target_position ILIKE $${params.length + 1} OR u.full_name ILIKE $${params.length + 1})`;
      const like = `%${q.trim()}%`;
      params.push(like);
    }

    if (minExp && !Number.isNaN(Number(minExp))) {
      sql += ` AND c.experience_years >= $${params.length + 1}`;
      params.push(Number(minExp));
    }

    if (skill && typeof skill === 'string' && skill.trim()) {
      sql += ` AND EXISTS (
        SELECT 1
        FROM jsonb_array_elements_text(c.skills) AS skills(skill_name)
        WHERE skills.skill_name ILIKE $${params.length + 1}
      )`;
      params.push(`%${skill.trim()}%`);
    }

    sql += ` ORDER BY c.updated_at DESC LIMIT 50`;
    const result = await pool.query(sql, params);
    res.json({ talents: result.rows });
  } catch (err) {
    console.error('getPublicTalents error:', err);
    res.status(500).json({ message: 'Lỗi tải danh sách ứng viên' });
  }
}

export async function getPublicCvById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    await pool.query('UPDATE cvs SET view_count = view_count + 1 WHERE id = $1 AND is_public = TRUE', [id]);
    const result = await pool.query(
      `SELECT c.*, u.full_name, u.avatar_url, u.email
       FROM cvs c JOIN users u ON c.user_id = u.id
       WHERE c.id = $1 AND c.is_public = TRUE`,
      [id]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Không tìm thấy CV công khai' });
      return;
    }
    res.json({ cv: result.rows[0] });
  } catch (err) {
    console.error('getPublicCvById error:', err);
    res.status(500).json({ message: 'Lỗi tải chi tiết CV' });
  }
}

export async function getMyCvs(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query(
      'SELECT * FROM cvs WHERE user_id = $1 ORDER BY updated_at DESC',
      [req.user!.id]
    );
    res.json({ cvs: result.rows });
  } catch (err) {
    console.error('getMyCvs error:', err);
    res.status(500).json({ message: 'Lỗi tải danh sách CV' });
  }
}

export async function createCv(req: AuthRequest, res: Response) {
  try {
    const { title, target_position, experience_years, skills, cv_data, template_id, is_public } = req.body;
    if (!title || !cv_data) {
      res.status(400).json({ message: 'Thiếu tiêu đề hoặc dữ liệu CV' });
      return;
    }

    const result = await pool.query<{ id: number }>(
      `INSERT INTO cvs (user_id, title, target_position, experience_years, skills, cv_data, template_id, is_public)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8)
       RETURNING id`,
      [
        req.user!.id,
        title,
        target_position || '',
        Number(experience_years || 0),
        JSON.stringify(skills || []),
        JSON.stringify(cv_data),
        template_id || 'minimal-pro',
        Boolean(is_public),
      ]
    );
    res.status(201).json({ id: result.rows[0].id, message: 'Tạo CV thành công' });
  } catch (err) {
    console.error('createCv error:', err);
    res.status(500).json({ message: 'Lỗi tạo CV' });
  }
}

export async function updateCv(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const { title, target_position, experience_years, skills, cv_data, template_id, is_public } = req.body;

    const result = await pool.query(
      `UPDATE cvs
       SET title = COALESCE($1, title),
           target_position = COALESCE($2, target_position),
           experience_years = COALESCE($3, experience_years),
           skills = COALESCE($4::jsonb, skills),
           cv_data = COALESCE($5::jsonb, cv_data),
           template_id = COALESCE($6, template_id),
           is_public = COALESCE($7, is_public)
       WHERE id = $8 AND user_id = $9`,
      [
        title ?? null,
        target_position ?? null,
        experience_years !== undefined ? Number(experience_years) : null,
        skills !== undefined ? JSON.stringify(skills) : null,
        cv_data !== undefined ? JSON.stringify(cv_data) : null,
        template_id ?? null,
        is_public !== undefined ? Boolean(is_public) : null,
        id,
        req.user!.id,
      ]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ message: 'Không tìm thấy CV hoặc không có quyền sửa' });
      return;
    }
    res.json({ message: 'Cập nhật CV thành công' });
  } catch (err) {
    console.error('updateCv error:', err);
    res.status(500).json({ message: 'Lỗi cập nhật CV' });
  }
}

export async function deleteCv(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const result = await pool.query(
      'DELETE FROM cvs WHERE id = $1 AND user_id = $2',
      [id, req.user!.id]
    );
    if (result.rowCount === 0) {
      res.status(404).json({ message: 'Không tìm thấy CV' });
      return;
    }
    res.json({ message: 'Đã xóa CV' });
  } catch (err) {
    console.error('deleteCv error:', err);
    res.status(500).json({ message: 'Không thể xóa CV (có thể CV đang được dùng để ứng tuyển)' });
  }
}
