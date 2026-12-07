CREATE DATABASE IF NOT EXISTS cv_marketplace CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cv_marketplace;

-- 1. Người dùng (Ứng viên & Nhà tuyển dụng)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    avatar_url VARCHAR(500),
    role ENUM('CANDIDATE', 'RECRUITER', 'ADMIN') NOT NULL DEFAULT 'CANDIDATE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Hồ sơ Công ty (Gắn với tài khoản Recruiter)
CREATE TABLE IF NOT EXISTS companies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recruiter_id INT NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    logo_url VARCHAR(500),
    website VARCHAR(255),
    location VARCHAR(150),
    company_size VARCHAR(50),
    description TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. CV của ứng viên (Lưu cấu trúc JSON để render nhiều mẫu giao diện)
CREATE TABLE IF NOT EXISTS cvs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    target_position VARCHAR(150),
    experience_years DECIMAL(3,1) DEFAULT 0,
    skills JSON,
    cv_data JSON NOT NULL,
    template_id VARCHAR(50) DEFAULT 'minimal-pro',
    is_public BOOLEAN DEFAULT FALSE,
    view_count INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Tin tuyển dụng của công ty (Chiều ứng viên tự đi tìm việc)
CREATE TABLE IF NOT EXISTS jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    salary_min INT,
    salary_max INT,
    currency VARCHAR(10) DEFAULT 'VND',
    location VARCHAR(150),
    work_type ENUM('ONSITE', 'HYBRID', 'REMOTE') DEFAULT 'ONSITE',
    description TEXT NOT NULL,
    requirements TEXT NOT NULL,
    status ENUM('OPEN', 'CLOSED') DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 5. Ứng tuyển việc làm (Ứng viên nộp CV vào Job)
CREATE TABLE IF NOT EXISTS applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    candidate_id INT NOT NULL,
    cv_id INT NOT NULL,
    cv_snapshot JSON NOT NULL,
    cover_letter TEXT,
    status ENUM('PENDING', 'VIEWED', 'INTERVIEW', 'REJECTED', 'OFFERED') DEFAULT 'PENDING',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (cv_id) REFERENCES cvs(id) ON DELETE RESTRICT
);

-- 6. Kết nối chủ động từ Chợ CV (Nhà tuyển dụng liên hệ ứng viên)
CREATE TABLE IF NOT EXISTS talent_connections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recruiter_id INT NOT NULL,
    candidate_id INT NOT NULL,
    cv_id INT NOT NULL,
    message TEXT NOT NULL,
    offered_position VARCHAR(150),
    status ENUM('SENT', 'ACCEPTED', 'DECLINED') DEFAULT 'SENT',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (cv_id) REFERENCES cvs(id) ON DELETE CASCADE
);
