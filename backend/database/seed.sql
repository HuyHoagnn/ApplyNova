INSERT INTO users (id, email, password_hash, full_name, role)
VALUES
    (1, 'recruiter@topcv-demo.vn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Trần Minh HR', 'RECRUITER'),
    (2, 'candidate@topcv-demo.vn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Nguyễn Văn An', 'CANDIDATE'),
    (3, 'hr@fpt-demo.vn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Lê Thu Hà (FPT)', 'RECRUITER'),
    (4, 'hr@vng-demo.vn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Phạm Quốc Bảo (VNG)', 'RECRUITER'),
    (5, 'hr@momo-demo.vn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Nguyễn Ngọc Anh (MoMo)', 'RECRUITER')
ON CONFLICT (id) DO NOTHING;

INSERT INTO companies (id, recruiter_id, name, website, location, company_size, description, is_verified)
VALUES
    (1, 1, 'Công ty Cổ phần Công nghệ FinTech Việt', 'https://fintechviet.vn', 'Hà Nội', '100-500 nhân viên', 'Phát triển nền tảng tài chính số và giải pháp thanh toán hiện đại.', TRUE),
    (2, 3, 'FPT Software', 'https://fptsoftware.com', 'Hà Nội', '1000+ nhân viên', 'Doanh nghiệp xuất khẩu phần mềm và chuyển đổi số hàng đầu Việt Nam.', TRUE),
    (3, 4, 'VNG Corporation', 'https://vng.com.vn', 'TP. Hồ Chí Minh', '1000+ nhân viên', 'Công ty công nghệ hàng đầu với hệ sinh thái Zalo, Zing, Cloud và Game.', TRUE),
    (4, 5, 'MoMo (M_Service)', 'https://momo.vn', 'TP. Hồ Chí Minh', '500-1000 nhân viên', 'Siêu ứng dụng thanh toán số hàng đầu tại Việt Nam.', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO jobs (id, company_id, title, salary_min, salary_max, currency, location, work_type, description, requirements, status)
VALUES
    (1, 1, 'Frontend Developer (Next.js / TypeScript)', 20, 30, 'triệu', 'Hà Nội', 'HYBRID', 'Xây dựng giao diện web tốc độ cao bằng Next.js App Router và Tailwind CSS.
Phối hợp với đội Backend và Product để tối ưu trải nghiệm người dùng.', 'Có từ 1.5 năm kinh nghiệm React/Next.js, nắm vững TypeScript.', 'OPEN'),
    (2, 1, 'Backend Node.js / Express Developer', 22, 35, 'triệu', 'TP. Hồ Chí Minh', 'ONSITE', 'Thiết kế RESTful API, tối ưu truy vấn PostgreSQL và bảo mật JWT.', 'Thành thạo Node.js, Express, PostgreSQL.', 'OPEN'),
    (3, 2, 'Full-stack Developer (React + Node.js)', 25, 40, 'triệu', 'Hà Nội', 'HYBRID', 'Tham gia phát triển hệ thống quản trị doanh nghiệp cho khách hàng Nhật Bản và Âu Mỹ.', 'Có kinh nghiệm React, Node.js, SQL và làm việc theo quy trình Agile.', 'OPEN'),
    (4, 2, 'QA / Automation Tester', 15, 24, 'triệu', 'Đà Nẵng', 'ONSITE', 'Viết test case, thực hiện kiểm thử tự động với Playwright/Selenium.', 'Tư duy logic tốt, có kinh nghiệm kiểm thử web/API.', 'OPEN'),
    (5, 3, 'Product UI/UX Designer', 18, 28, 'triệu', 'TP. Hồ Chí Minh', 'HYBRID', 'Thiết kế wireframe, prototype trên Figma và xây dựng Design System.', 'Có portfolio sản phẩm thực tế, thành thạo Figma.', 'OPEN'),
    (6, 4, 'Business Analyst (Fintech)', 20, 32, 'triệu', 'TP. Hồ Chí Minh', 'ONSITE', 'Phân tích nghiệp vụ thanh toán, viết tài liệu SRS và phối hợp với đội kỹ thuật.', 'Có kinh nghiệm làm BA trong lĩnh vực Fintech/E-commerce.', 'OPEN')
ON CONFLICT (id) DO NOTHING;

INSERT INTO cvs (id, user_id, title, target_position, experience_years, skills, cv_data, template_id, is_public, view_count)
VALUES (
    1,
    2,
    'Frontend Developer (Next.js / TS)',
    'Frontend Developer',
    2.0,
    '["React", "Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL"]'::jsonb,
    '{"fullName":"Nguyễn Văn An","email":"candidate@topcv-demo.vn","phone":"0901 234 567","location":"Hà Nội","summary":"Lập trình viên Frontend với 2 năm kinh nghiệm xây dựng ứng dụng web bằng Next.js và TypeScript.","experiences":[{"company":"TechCorp Vietnam","position":"Frontend Developer","period":"03/2024 - Hiện tại","description":"Phát triển hệ thống quản trị và tối ưu hiệu năng giao diện."}],"education":[{"school":"Đại học Bách Khoa Hà Nội","degree":"Kỹ sư CNTT","period":"2019 - 2023"}],"projects":[]}'::jsonb,
    'modern-emerald',
    TRUE,
    18
)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('companies', 'id'), COALESCE((SELECT MAX(id) FROM companies), 1));
SELECT setval(pg_get_serial_sequence('jobs', 'id'), COALESCE((SELECT MAX(id) FROM jobs), 1));
SELECT setval(pg_get_serial_sequence('cvs', 'id'), COALESCE((SELECT MAX(id) FROM cvs), 1));
