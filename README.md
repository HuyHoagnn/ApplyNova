# Chợ CV backend

Backend dùng Express, TypeScript, MySQL 8.0.16+ (để thực thi `CHECK`) và `mysql2/promise`.

## Chạy lần đầu

1. Chạy `db/schema_mysql.sql` trong MySQL Workbench.
2. Sao chép `.env.example` thành `.env` và cập nhật thông tin MySQL cùng `JWT_SECRET`.
3. Chạy `npm install`, sau đó `npm run dev` từ thư mục gốc. Nếu đang đứng trong `backend/`, lệnh `npm run dev` sẽ chuyển tiếp tới script ở thư mục gốc.

CV upload được lưu cục bộ trong `uploads/` (tối đa 5 MB, PDF/DOCX). Thư mục này không được serve công khai; recruiter chỉ tải được CV sau khi kết nối được ứng viên chấp nhận.

## API chính

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/cvs`, `POST /api/cvs/builder`, `POST /api/cvs/upload`
- `PATCH /api/cvs/:id/publish`, `GET /api/cvs/:fileKey/file`
- `GET /api/marketplace/cvs`
- `GET /api/connections`, `POST /api/connections`
- `PATCH /api/connections/:id/respond`, `PATCH /api/connections/:id/status`
- `GET /api/connections/:id/logs`

Các API ngoài đăng ký/đăng nhập yêu cầu `Authorization: Bearer <token>`. Marketplace và thao tác gửi lời mời dành cho recruiter; quản lý CV và phản hồi lời mời dành cho candidate.
