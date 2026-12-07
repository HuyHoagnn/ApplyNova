# CV Market — Frontend (`http://localhost:3000`)

Giao diện người dùng (Frontend) cho hệ thống **Chợ CV & Kết nối Tuyển dụng (Reverse-Recruitment Marketplace)** — nơi ứng viên thiết kế CV trực quan, bật trạng thái tìm việc để nhà tuyển dụng chủ động liên hệ, hoặc tự khám phá danh sách công ty và cơ hội nghề nghiệp.

---

## Công nghệ sử dụng

- **Framework:** Next.js (App Router) & React
- **Ngôn ngữ:** TypeScript
- **Styling & UI:** Tailwind CSS (tối ưu bố cục Split-Screen, chuẩn in A4, hạn chế đổ bóng thừa)
- **HTTP Client:** Axios / Fetch API (tự động gắn Bearer Token & xử lý Refresh Token)
- **Kết nối Backend:** Node.js + Express + TypeScript (`http://localhost:4000`)

---

## Tính năng chính

### Dành cho Ứng viên (`CANDIDATE`)
- **Live CV Builder:** Trình tạo CV chia đôi màn hình (bên trái nhập liệu, bên phải xem trước khổ A4 thời gian thực) và hỗ trợ xuất file PDF.
- **Chợ CV (Public Profile):** Công tắc bật/tắt trạng thái công khai (`is_public`) để hiển thị hồ sơ trên danh sách ứng viên cho nhà tuyển dụng tìm kiếm.
- **Quản lý kết nối & Việc làm:** Theo dõi lượt xem CV, phản hồi lời mời kết nối từ nhà tuyển dụng và duyệt danh sách công ty đang tuyển dụng.

### Dành cho Nhà tuyển dụng (`RECRUITER`)
- **Tìm kiếm nhân tài (`/talents`):** Lọc ứng viên theo vị trí, kỹ năng (React, Node.js, TypeScript, MySQL...), số năm kinh nghiệm.
- **Gửi lời mời kết nối:** Xem chi tiết CV công khai và gửi đề nghị phỏng vấn/tuyển dụng trực tiếp tới ứng viên.
- **Quản lý hồ sơ công ty & Tin tuyển dụng:** Cập nhật thông tin doanh nghiệp và đăng tin tuyển dụng.

---

## Cấu trúc thư mục

```text
frontend/
├── public/                 # Tài nguyên tĩnh (logo, hình ảnh mặc định)
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── (auth)/         # Đăng nhập (/login), Đăng ký (/register)
│   │   ├── (public)/       # Trang chủ (/), Chợ CV (/talents), Việc làm (/jobs), Công ty (/companies)
│   │   └── dashboard/      # Khu vực quản lý cá nhân (CV của tôi, Lời mời kết nối, Hồ sơ NTD)
│   ├── components/         # Các component tái sử dụng
│   │   ├── cv-builder/     # Form nhập liệu & các mẫu template CV A4
│   │   ├── layout/         # Navbar, Sidebar, Footer
│   │   └── ui/             # Button, Input, Badge, Modal, Skeleton
│   ├── lib/                # Cấu hình Axios, helper xử lý JWT, format ngày/lương
│   └── types/              # Định nghĩa TypeScript interfaces (User, CV, Connection, Job)
├── .env.local              # Biến môi trường phía client
├── next.config.ts          # Cấu hình Next.js
├── package.json
└── tsconfig.json
