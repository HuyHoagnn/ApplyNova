# ApplyNova — Chợ CV & Tuyển dụng

ApplyNova là ứng dụng web demo kết nối ứng viên và nhà tuyển dụng. Ứng viên có thể tạo CV, công khai CV trên Chợ CV hoặc ứng tuyển tin tuyển dụng. Nhà tuyển dụng có thể đăng tin, tìm hồ sơ công khai và gửi lời mời kết nối.

> Đây là dự án demo. Một số nội dung trên trang chủ và danh sách công ty là dữ liệu mẫu; không xem các con số hiển thị như thống kê vận hành thực tế.

## Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS |
| Backend API | Node.js, Express, TypeScript |
| Cơ sở dữ liệu | PostgreSQL trên Supabase, kết nối bằng `pg` |
| Xác thực | JWT trong cookie `httpOnly`, `bcryptjs`, middleware phân quyền |

Supabase cung cấp PostgreSQL cho dự án; Express API cần chạy riêng trên máy local hoặc một dịch vụ hosting Node.js. Frontend hiện gọi Express API, không kết nối trực tiếp tới Supabase.

## Chức năng hiện có

### Ứng viên

- Đăng ký, đăng nhập và đăng xuất.
- Tạo CV bằng form, xem trước theo khổ A4, chọn một trong hai mẫu và lưu nhiều CV.
- Đặt CV ở chế độ công khai/riêng tư và xem lượt truy cập.
- Tìm tin tuyển dụng, xem chi tiết và nộp CV đã lưu.
- Xem lịch sử ứng tuyển và phản hồi lời mời kết nối từ nhà tuyển dụng.

### Nhà tuyển dụng

- Tạo/cập nhật hồ sơ công ty và đăng tin tuyển dụng.
- Tìm CV công khai theo từ khóa, kỹ năng và số năm kinh nghiệm.
- Xem CV và gửi lời mời kết nối tới ứng viên.
- API hỗ trợ xem ứng viên theo tin tuyển dụng và cập nhật trạng thái hồ sơ.

## Giới hạn hiện tại

- Nút xuất CV mở hộp thoại in của trình duyệt; chưa tạo và lưu file PDF trên server.
- Chưa có API tải CV PDF/DOCX hoặc tích hợp object storage.
- Chợ CV giới hạn tối đa 50 kết quả; tìm việc hỗ trợ từ khóa, hình thức làm việc và địa điểm qua API.
- Chưa có giao diện quản trị riêng, lịch phỏng vấn, audit log hoặc dashboard KPI.
- Dữ liệu trang chủ và dữ liệu dự phòng của trang công ty có thể là dữ liệu demo tĩnh.
- Chưa xác nhận kết nối production, kiểm thử bảo mật, hiệu năng hay thử nghiệm người dùng.

## Cấu trúc dự án

```text
.
├── backend/
│   ├── database/
│   │   ├── schema.sql       # Schema PostgreSQL cho Supabase
│   │   └── seed.sql         # Dữ liệu demo
│   ├── src/
│   │   ├── config/          # Cấu hình môi trường và PostgreSQL pool
│   │   ├── controllers/     # Xử lý API
│   │   ├── middlewares/     # Xác thực và phân quyền
│   │   ├── routes/          # Định tuyến API
│   │   └── index.ts         # Khởi chạy Express
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/             # Các trang Next.js
    │   ├── components/      # Thành phần giao diện
    │   └── lib/             # API client, auth context và kiểu dữ liệu
    └── package.json
```

## Chạy backend

### 1. Tạo database trên Supabase

1. Tạo hoặc mở project Supabase.
2. Trong **SQL Editor**, chạy nội dung `backend/database/schema.sql`.
3. Nếu cần dữ liệu minh họa, chỉ trên database demo mới, chạy tiếp `backend/database/seed.sql`.

Schema hiện dùng PostgreSQL. Không chạy các file này trên MySQL. Nếu database đã có dữ liệu hoặc bảng cũ, hãy sao lưu và kiểm tra trước khi áp dụng.

### 2. Cấu hình biến môi trường

Từ PowerShell:

```powershell
cd D:\Blingkedln\backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Mở `backend/.env`, thiết lập:

- `DATABASE_URL`: connection string PostgreSQL lấy từ Supabase Dashboard → **Connect**. Nếu direct connection không dùng được trên mạng IPv4, thử **Session pooler**.
- `JWT_ACCESS_SECRET` và `JWT_REFRESH_SECRET`: thay bằng các chuỗi ngẫu nhiên riêng, không dùng giá trị mẫu.
- `FRONTEND_URL`: mặc định `http://localhost:3000`; cập nhật nếu frontend chạy ở địa chỉ khác.

Không commit `.env`, không đưa `DATABASE_URL` hoặc database password vào frontend. Biến `NEXT_PUBLIC_SUPABASE_*` không cần thiết với luồng hiện tại. Repository có `.gitignore` loại trừ file `.env`.

### 3. Cài dependencies và chạy API

```powershell
cd D:\Blingkedln\backend
npm install
npm run dev
```

API mặc định chạy tại `http://localhost:4000`. Kiểm tra `http://localhost:4000/health`; khi kết nối database thành công, phản hồi có `"database":"ok"`.

Build backend:

```powershell
cd D:\Blingkedln\backend
npm run build
```

## Chạy frontend

Trong terminal khác:

```powershell
cd D:\Blingkedln\frontend
npm install
```

Frontend mặc định gọi `http://localhost:4000/api`. Nếu backend chạy ở địa chỉ khác, tạo/cập nhật `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Sau đó chạy:

```powershell
npm run dev
```

Mở `http://localhost:3000`. Build frontend bằng `npm run build` trong thư mục `frontend`.

## API chính

Các endpoint dưới đây có tiền tố `/api`, trừ `/health`.

| Nhóm | Endpoint | Mô tả |
| --- | --- | --- |
| Health | `GET /health` | Kiểm tra API và kết nối database |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | Tài khoản và phiên đăng nhập |
| CV cá nhân | `GET/POST /cvs`, `PUT/DELETE /cvs/:id` | Quản lý CV của ứng viên |
| Chợ CV | `GET /talents`, `GET /talents/:id` | Tìm và xem CV công khai |
| Công ty | `GET /companies`, `GET /companies/:id`, `GET/PUT /my-company` | Danh sách và hồ sơ công ty |
| Việc làm | `GET /jobs`, `GET /jobs/:id`, `GET /my-jobs`, `POST /jobs`, `PATCH /jobs/:id/status` | Tìm, đăng và quản lý tin |
| Ứng tuyển | `POST /applications`, `GET /my-applications`, `GET /jobs/:jobId/applications`, `PATCH /applications/:id/status` | Nộp CV và xử lý đơn |
| Kết nối | `POST /connections`, `GET /connections`, `PATCH /connections/:id/respond` | Gửi và phản hồi lời mời |

Các endpoint quản lý cá nhân yêu cầu đăng nhập; endpoint ứng tuyển và kết nối còn kiểm tra vai trò ứng viên/nhà tuyển dụng.

## Triển khai

Khi deploy, cấu hình các biến môi trường tương ứng trên dịch vụ backend và frontend. Express API nên được deploy trên nền tảng hỗ trợ tiến trình Node.js; Supabase ở cấu hình này chỉ đóng vai trò PostgreSQL. Hãy giới hạn CORS theo domain frontend, dùng secrets riêng cho production và không bật quyền truy cập database từ frontend.
