# CV Market — Nền tảng Tạo CV & Chợ Tuyển Dụng Trực Tuyến

Hệ thống Full-Stack kết hợp giữa **Trình tạo CV trực quan (Live CV Builder)**, **Chợ nhân tài (Reverse Recruitment)** — nơi ứng viên công khai hồ sơ để nhà tuyển dụng chủ động săn đón — và **Cổng việc làm truyền thống** (ứng viên tự tìm kiếm công ty và nộp hồ sơ trực tiếp).

- **Frontend URL:** `http://localhost:3000`
- **Backend API URL:** `http://localhost:4000/api`
- **Database:** MySQL 8.0 (`cv_market`)

---

## 1. Tech Stack

| Thành phần | Công nghệ sử dụng |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS |
| **Backend** | Node.js, Express.js, TypeScript, `mysql2/promise` |
| **Database** | MySQL 8.0 (Quản lý qua MySQL Workbench) |
| **Xác thực & Bảo mật** | JWT (`Access Token` + `Refresh Token` qua `httpOnly Cookie`), `bcrypt`, RBAC Middleware |
| **Upload & Lưu trữ** | `Multer` (Upload Avatar, Logo công ty, file PDF CV đính kèm) |

---

## 2. Danh sách chức năng đầy đủ (Full Features)

### A. Phân hệ Xác thực & Phân quyền (Authentication & RBAC)
- Đăng ký tài khoản với 2 vai trò độc lập: **Ứng viên (`CANDIDATE`)** và **Nhà tuyển dụng (`RECRUITER`)**.
- Đăng nhập, đăng xuất, tự động cấp lại `Access Token` thông qua `Refresh Token` lưu trong `httpOnly Cookie`.
- Bảo vệ route cả phía Frontend (Next.js Middleware) lẫn Backend (Express Auth & Role Middleware).
- Quản lý thông tin cá nhân, đổi mật khẩu, cập nhật ảnh đại diện.

### B. Phân hệ Ứng viên (`CANDIDATE`)
- **Live CV Builder (Tạo & Sửa CV thời gian thực):**
  - Giao diện chia đôi màn hình (Split-Screen): Form nhập liệu bên trái, bản xem trước khổ chuẩn **A4 (`210mm x 297mm`)** bên phải.
  - Hỗ trợ chuyển đổi nhiều mẫu giao diện CV (Tối giản, Hiện đại, Chuyên nghiệp) từ cùng một nguồn dữ liệu JSON.
  - Xuất trực tiếp CV ra file **PDF** chuẩn in ấn hoặc tải lên file PDF CV có sẵn.
- **Quản lý trạng thái trên Chợ CV:**
  - Tạo và lưu trữ nhiều phiên bản CV khác nhau cho từng vị trí ứng tuyển.
  - Công tắc bật/tắt trạng thái công khai (`is_public`) để hiển thị CV trên Chợ nhân tài.
  - Thống kê lượt xem CV từ các nhà tuyển dụng (`view_count`).
- **Tự tìm kiếm việc làm & Công ty:**
  - Duyệt danh sách công ty đang tuyển dụng, xem chi tiết quy mô, địa điểm, giới thiệu doanh nghiệp.
  - Lọc tin tuyển dụng theo từ khóa, mức lương, địa điểm, hình thức làm việc (`Onsite`, `Hybrid`, `Remote`).
  - Chọn một trong các CV đã tạo để ứng tuyển nhanh (hệ thống tự động lưu bản sao cứng `cv_snapshot` tại thời điểm nộp).
- **Quản lý kết nối & Trạng thái ứng tuyển:**
  - Xem danh sách lời mời phỏng vấn/kết nối do nhà tuyển dụng chủ động gửi tới; bấm **Chấp nhận** hoặc **Từ chối**.
  - Theo dõi tiến trình các công việc đã nộp đơn (`Đã nộp` → `NTD đã xem` → `Phỏng vấn` → `Nhận việc` / `Từ chối`).

### C. Phân hệ Nhà tuyển dụng (`RECRUITER`)
- **Hồ sơ Doanh nghiệp (Company Profile):**
  - Tạo và cập nhật thông tin công ty (tên, logo, website, quy mô nhân sự, địa chỉ, mô tả văn hóa).
- **Chợ CV — Tìm kiếm & Săn đón nhân tài (`/talents`):**
  - Duyệt danh sách tất cả các CV đang bật chế độ công khai (`is_public = true`).
  - Bộ lọc đa tiêu chí: vị trí mong muốn, kỹ năng chuyên môn (`React`, `Next.js`, `Node.js`, `TypeScript`, `MySQL`...), số năm kinh nghiệm.
  - Xem trước toàn bộ nội dung CV định dạng A4 và bấm **Gửi lời mời kết nối** kèm lời nhắn và vị trí đề xuất.
- **Quản lý Tin tuyển dụng & Ứng viên:**
  - Đăng tin tuyển dụng mới, chỉnh sửa nội dung, đóng/mở trạng thái nhận hồ sơ (`OPEN` / `CLOSED`).
  - Xem danh sách ứng viên đã nộp vào từng tin tuyển dụng, đọc bản `cv_snapshot` và cập nhật trạng thái xử lý hồ sơ.

### D. Phân hệ Quản trị (`ADMIN` - Mở rộng)
- Duyệt xác thực doanh nghiệp (`is_verified`).
- Kiểm duyệt nội dung CV công khai và tin tuyển dụng vi phạm.

---

## 3. Cấu trúc thư mục dự án (Full Project Structure)

```text
cv-marketplace/
├── database/                         # Script khởi tạo & dữ liệu mẫu MySQL
│   ├── schema.sql                    # Tạo database cv_market và toàn bộ bảng
│   └── seed.sql                      # Dữ liệu mẫu (Users, Companies, CVs, Jobs)
│
├── backend/                          # API Server (Node.js + Express + TypeScript)
│   ├── uploads/                      # Thư mục lưu file upload local (avatars, logos, pdfs)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts                 # Khởi tạo MySQL connection pool (mysql2/promise)
│   │   │   └── env.ts                # Đọc và kiểm tra biến môi trường (.env)
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts    # Xác thực JWT (requireAuth) & phân quyền (requireRole)
│   │   │   ├── upload.middleware.ts  # Cấu hình Multer kiểm tra định dạng & dung lượng file
│   │   │   └── error.middleware.ts   # Bắt và chuẩn hóa mã lỗi HTTP trả về client
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts    # Đăng ký, đăng nhập, refresh token, đăng xuất
│   │   │   ├── user.controller.ts    # Cập nhật hồ sơ cá nhân, đổi mật khẩu
│   │   │   ├── cv.controller.ts      # CRUD CV, bật/tắt is_public, lấy danh sách Chợ CV
│   │   │   ├── company.controller.ts # Tạo/cập nhật thông tin công ty, danh sách công ty
│   │   │   ├── job.controller.ts     # CRUD tin tuyển dụng, tìm kiếm & lọc việc làm
│   │   │   ├── application.controller.ts # Nộp CV vào Job (tạo cv_snapshot), đổi trạng thái
│   │   │   └── connection.controller.ts  # NTD gửi lời mời từ Chợ CV, ứng viên phản hồi
│   │   ├── services/
│   │   │   ├── auth.service.ts       # Hash mật khẩu, sinh cặp Access/Refresh Token
│   │   │   ├── cv.service.ts         # Xử lý dữ liệu JSON CV, tăng view_count
│   │   │   └── connection.service.ts # Kiểm tra điều kiện kết nối, lưu lịch sử tương tác
│   │   ├── routes/
│   │   │   ├── index.ts              # Gom nhóm toàn bộ routes dưới tiền tố /api
│   │   │   ├── auth.routes.ts
│   │   │   ├── cv.routes.ts
│   │   │   ├── company.routes.ts
│   │   │   ├── job.routes.ts
│   │   │   ├── application.routes.ts
│   │   │   └── connection.routes.ts
│   │   ├── types/
│   │   │   └── index.ts              # Định nghĩa kiểu dữ liệu Request, Payload, Models
│   │   ├── utils/
│   │   │   └── jwt.ts                # Hàm ký và verify Access/Refresh Token
│   │   └── server.ts                 # Điểm khởi chạy Express app, cấu hình CORS & Cookie
│   ├── .env                          # Biến môi trường Backend (DB, JWT Secrets)
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                         # Web Client (Next.js App Router + React + TypeScript)
│   ├── public/
│   │   └── images/                   # Ảnh placeholder, logo mặc định
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/               # Nhóm trang xác thực (layout tối giản)
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (public)/             # Nhóm trang công khai
│   │   │   │   ├── page.tsx          # Trang chủ (Landing Page + Việc làm & CV nổi bật)
│   │   │   │   ├── talents/          # Chợ CV (Danh sách & chi tiết hồ sơ ứng viên)
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   ├── jobs/             # Danh sách việc làm (Split-screen) & chi tiết Job
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   └── companies/        # Danh sách công ty & trang chi tiết từng công ty
│   │   │   │       ├── page.tsx
│   │   │   │       └── [id]/page.tsx
│   │   │   ├── dashboard/            # Khu vực quản trị cá nhân sau đăng nhập
│   │   │   │   ├── layout.tsx        # Sidebar điều hướng theo vai trò (Ứng viên / NTD)
│   │   │   │   ├── page.tsx          # Tổng quan thống kê (Lượt xem CV, Lời mời, Đơn ứng tuyển)
│   │   │   │   ├── cvs/              # Quản lý danh sách CV của ứng viên
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── create/page.tsx     # Trình tạo CV mới (Live Builder)
│   │   │   │   │   └── [id]/edit/page.tsx  # Chỉnh sửa CV hiện có
│   │   │   │   ├── applications/page.tsx   # Lịch sử ứng tuyển của ứng viên
│   │   │   │   ├── connections/page.tsx    # Lời mời kết nối (nhận được / đã gửi)
│   │   │   │   ├── company/page.tsx        # Quản lý hồ sơ công ty (dành cho NTD)
│   │   │   │   └── recruiter-jobs/         # Quản lý tin tuyển dụng & hồ sơ nộp vào (NTD)
│   │   │   │       ├── page.tsx
│   │   │   │       ├── create/page.tsx
│   │   │   │       └── [id]/applicants/page.tsx
│   │   │   ├── globals.css           # Tailwind CSS + quy tắc CSS chuẩn in khổ A4 (@media print)
│   │   │   └── layout.tsx            # Root Layout, font chữ (Inter / Plus Jakarta Sans)
│   │   ├── components/
│   │   │   ├── cv-builder/
│   │   │   │   ├── CVFormEditor.tsx  # Form nhập thông tin cá nhân, học vấn, kinh nghiệm, dự án
│   │   │   │   ├── CVPreviewA4.tsx   # Khung hiển thị tờ A4 tỷ lệ chuẩn
│   │   │   │   └── templates/        # Các mẫu giao diện CV (MinimalTemplate, ModernTemplate)
│   │   │   ├── jobs/
│   │   │   │   ├── JobCard.tsx       # Thẻ hiển thị tóm tắt công việc
│   │   │   │   ├── JobFilterBar.tsx  # Thanh lọc theo lương, địa điểm, hình thức làm việc
│   │   │   │   └── ApplyModal.tsx    # Hộp thoại chọn CV và viết thư giới thiệu khi ứng tuyển
│   │   │   ├── talents/
│   │   │   │   ├── TalentCard.tsx    # Thẻ ứng viên trên Chợ CV
│   │   │   │   └── ConnectModal.tsx  # Hộp thoại NTD gửi lời mời phỏng vấn cho ứng viên
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.tsx        # Thanh điều hướng chính
│   │   │   │   ├── Sidebar.tsx       # Thanh menu bên trái trong Dashboard
│   │   │   │   └── Footer.tsx
│   │   │   └── ui/                   # Thư viện UI cơ bản (Button, Input, Badge, Switch, Skeleton)
│   │   ├── context/
│   │   │   └── AuthContext.tsx       # Quản lý trạng thái đăng nhập và thông tin User toàn cục
│   │   ├── lib/
│   │   │   ├── axios.ts              # Axios instance + Interceptor tự động refresh token khi 401
│   │   │   └── formatters.ts         # Định dạng tiền tệ (VNĐ/USD), ngày tháng, kinh nghiệm
│   │   └── types/
│   │       ├── auth.ts
│   │       ├── cv.ts                 # Interface cấu trúc JSON của CV
│   │       ├── job.ts
│   │       └── connection.ts
│   ├── .env.local                    # Biến môi trường Frontend
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
│
└── README.md                         # Tài liệu tổng quan toàn bộ dự án
