CREATE TABLE IF NOT EXISTS appointment_requests (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  service ENUM(
    'Hernia surgery',
    'Gallbladder care',
    'Laparoscopic surgery',
    'Bariatric surgery',
    'Proctology',
    'Other procedures',
    'General consultation'
  ) NOT NULL,
  preferred_date DATE NULL,
  status ENUM('new', 'confirmed', 'contacted', 'completed', 'cancelled') NOT NULL DEFAULT 'new',
  admin_notes TEXT NULL,
  assigned_to CHAR(36) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_appointment_status (status),
  INDEX idx_appointment_created_at (created_at)
);

CREATE TABLE IF NOT EXISTS admin_users (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('superadmin', 'admin') NOT NULL DEFAULT 'admin',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id CHAR(36) PRIMARY KEY,
  admin_user_id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  revoked_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_session_user FOREIGN KEY (admin_user_id)
    REFERENCES admin_users(id) ON DELETE CASCADE,
  INDEX idx_admin_session_user (admin_user_id),
  INDEX idx_admin_session_expiry (expires_at)
);

CREATE TABLE IF NOT EXISTS seo_pages (
  route VARCHAR(255) PRIMARY KEY,
  title VARCHAR(70) NOT NULL,
  description VARCHAR(170) NOT NULL,
  keywords TEXT NOT NULL,
  og_image VARCHAR(255) NOT NULL,
  schema_type ENUM('WebPage', 'ProfilePage', 'CollectionPage', 'MedicalProcedure') NOT NULL,
  is_indexed BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by CHAR(36) NULL,
  CONSTRAINT fk_seo_updated_by FOREIGN KEY (updated_by)
    REFERENCES admin_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS content_blocks (
  `key` VARCHAR(255) PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  content JSON NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by CHAR(36) NULL,
  CONSTRAINT fk_content_updated_by FOREIGN KEY (updated_by)
    REFERENCES admin_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id CHAR(36) PRIMARY KEY,
  actor_id CHAR(36) NULL,
  actor_email VARCHAR(255) NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(255) NULL,
  metadata JSON NOT NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id)
    REFERENCES admin_users(id) ON DELETE SET NULL,
  INDEX idx_audit_created_at (created_at)
);

ALTER TABLE appointment_requests
  ADD CONSTRAINT fk_appointment_assignee FOREIGN KEY (assigned_to)
    REFERENCES admin_users(id) ON DELETE SET NULL;
