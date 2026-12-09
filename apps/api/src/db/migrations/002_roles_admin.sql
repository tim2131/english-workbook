-- 角色：考生（member）、管理者（admin）、通路／補習班（partner）；後台需要的資料表
-- 題本、題目是全站共用的唯讀資料；管理者在示範環境裡的修改存在「沙盒覆寫表」，只影響自己的沙盒

ALTER TABLE users ADD COLUMN role VARCHAR(8) NOT NULL DEFAULT 'member';
ALTER TABLE users ADD COLUMN status VARCHAR(10) NOT NULL DEFAULT 'active';
ALTER TABLE users ADD COLUMN channel_id INT NULL;
ALTER TABLE users ADD COLUMN last_login_at DATETIME NULL;
CREATE INDEX idx_users_role ON users (sandbox_id, role);

CREATE TABLE channels (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  sandbox_id CHAR(22) NOT NULL,
  name VARCHAR(30) NOT NULL,
  kind VARCHAR(8) NOT NULL,
  contact VARCHAR(20) NOT NULL,
  phone VARCHAR(16) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_channels_sbx (sandbox_id),
  CONSTRAINT fk_channels_sandbox FOREIGN KEY (sandbox_id) REFERENCES sandboxes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE code_batches (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  sandbox_id CHAR(22) NOT NULL,
  channel_id INT NULL,
  book_id VARCHAR(8) NOT NULL,
  name VARCHAR(30) NOT NULL,
  qty SMALLINT NOT NULL,
  expires_at DATETIME NULL,
  created_by INT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_batches_sbx (sandbox_id, created_at),
  CONSTRAINT fk_batches_sandbox FOREIGN KEY (sandbox_id) REFERENCES sandboxes (id) ON DELETE CASCADE,
  CONSTRAINT fk_batches_book FOREIGN KEY (book_id) REFERENCES books (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE codes ADD COLUMN batch_id INT NULL;
ALTER TABLE codes ADD COLUMN expires_at DATETIME NULL;
ALTER TABLE codes ADD COLUMN voided TINYINT NOT NULL DEFAULT 0;
CREATE INDEX idx_codes_batch ON codes (batch_id);

ALTER TABLE orders ADD COLUMN refunded_at DATETIME NULL;
ALTER TABLE orders ADD COLUMN refund_reason VARCHAR(100) NULL;

ALTER TABLE feedback ADD COLUMN replied_by INT NULL;

CREATE TABLE book_overrides (
  sandbox_id CHAR(22) NOT NULL,
  book_id VARCHAR(8) NOT NULL,
  name VARCHAR(40) NULL,
  price INT NULL,
  on_sale TINYINT NULL,
  intro VARCHAR(400) NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (sandbox_id, book_id),
  CONSTRAINT fk_bo_sandbox FOREIGN KEY (sandbox_id) REFERENCES sandboxes (id) ON DELETE CASCADE,
  CONSTRAINT fk_bo_book FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE question_overrides (
  sandbox_id CHAR(22) NOT NULL,
  question_id INT NOT NULL,
  prompt VARCHAR(400) NULL,
  options JSON NULL,
  answer TINYINT NULL,
  explain_zh VARCHAR(600) NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (sandbox_id, question_id),
  CONSTRAINT fk_qo_sandbox FOREIGN KEY (sandbox_id) REFERENCES sandboxes (id) ON DELETE CASCADE,
  CONSTRAINT fk_qo_question FOREIGN KEY (question_id) REFERENCES questions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE admin_logs (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  sandbox_id CHAR(22) NOT NULL,
  user_id INT NULL,
  action VARCHAR(16) NOT NULL,
  target VARCHAR(40) NOT NULL,
  detail VARCHAR(200) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_logs_sbx (sandbox_id, created_at),
  CONSTRAINT fk_logs_sandbox FOREIGN KEY (sandbox_id) REFERENCES sandboxes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
