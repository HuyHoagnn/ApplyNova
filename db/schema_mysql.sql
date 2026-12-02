CREATE DATABASE IF NOT EXISTS cv_market
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cv_market;

CREATE TABLE users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('candidate', 'recruiter', 'admin') NOT NULL DEFAULT 'candidate',
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NULL,
    company_name VARCHAR(200) NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cvs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    source_type ENUM('builder', 'uploaded') NOT NULL,
    template_code VARCHAR(50) NULL,
    cv_content JSON NULL,
    file_url TEXT NULL,
    file_key VARCHAR(500) NULL,
    file_name VARCHAR(255) NULL,
    file_size_bytes BIGINT UNSIGNED NULL,
    target_position VARCHAR(200) NULL,
    experience_years DECIMAL(4,1) NOT NULL DEFAULT 0.0,
    expected_salary BIGINT UNSIGNED NULL,
    location VARCHAR(120) NULL,
    skills JSON NULL,
    is_public TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_cvs_user_id (user_id),
    KEY idx_cvs_public_updated (is_public, updated_at),
    KEY idx_cvs_location (location),
    KEY idx_cvs_experience (experience_years),
    KEY idx_cvs_expected_salary (expected_salary),
    CONSTRAINT fk_cvs_user FOREIGN KEY (user_id) REFERENCES users(id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_cvs_experience_nonneg CHECK (experience_years >= 0),
    CONSTRAINT chk_cvs_source_data CHECK (
      (source_type = 'builder' AND cv_content IS NOT NULL)
      OR (source_type = 'uploaded' AND file_url IS NOT NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE connections (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    cv_id BIGINT UNSIGNED NOT NULL,
    candidate_id BIGINT UNSIGNED NOT NULL,
    recruiter_id BIGINT UNSIGNED NOT NULL,
    job_title_offer VARCHAR(200) NOT NULL,
    message TEXT NULL,
    status ENUM('invited', 'accepted', 'declined', 'interviewing', 'hired', 'rejected')
      NOT NULL DEFAULT 'invited',
    cv_snapshot JSON NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_connection_cv_recruiter (cv_id, recruiter_id),
    KEY idx_connections_candidate_status (candidate_id, status, updated_at),
    KEY idx_connections_recruiter_status (recruiter_id, status, updated_at),
    KEY idx_connections_cv_id (cv_id),
    CONSTRAINT fk_connections_cv FOREIGN KEY (cv_id) REFERENCES cvs(id)
      ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_connections_candidate FOREIGN KEY (candidate_id) REFERENCES users(id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_connections_recruiter FOREIGN KEY (recruiter_id) REFERENCES users(id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_connections_distinct_users CHECK (candidate_id <> recruiter_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE connection_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    connection_id BIGINT UNSIGNED NOT NULL,
    changed_by BIGINT UNSIGNED NOT NULL,
    from_status VARCHAR(20) NULL,
    to_status ENUM('invited', 'accepted', 'declined', 'interviewing', 'hired', 'rejected') NOT NULL,
    note TEXT NULL,
    changed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_connection_logs_conn_id (connection_id, changed_at),
    CONSTRAINT fk_connection_logs_connection FOREIGN KEY (connection_id) REFERENCES connections(id)
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_connection_logs_user FOREIGN KEY (changed_by) REFERENCES users(id)
      ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
