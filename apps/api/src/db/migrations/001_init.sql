-- 英語題本：題庫（全站共用、唯讀）＋訪客沙盒（每位訪客各自一份會員、購物車、訂單、作答紀錄）

-- ---------------------------------------------------------------- 題庫
CREATE TABLE books (
  id VARCHAR(8) NOT NULL PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  kind VARCHAR(8) NOT NULL,
  qcount SMALLINT NOT NULL,
  minutes SMALLINT NOT NULL DEFAULT 0,
  price INT NOT NULL,
  on_sale TINYINT NOT NULL DEFAULT 1,
  sort SMALLINT NOT NULL DEFAULT 0,
  intro VARCHAR(400) NOT NULL,
  points JSON NOT NULL,
  parts JSON NOT NULL,
  skin JSON NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE qgroups (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  book_id VARCHAR(8) NOT NULL,
  seq SMALLINT NOT NULL,
  part TINYINT NOT NULL,
  scene VARCHAR(24) NULL,
  directions VARCHAR(400) NULL,
  script TEXT NULL,
  UNIQUE KEY uq_group (book_id, seq),
  CONSTRAINT fk_qgroups_book FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE questions (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  book_id VARCHAR(8) NOT NULL,
  no SMALLINT NOT NULL,
  group_id INT NOT NULL,
  part TINYINT NOT NULL,
  qtype VARCHAR(16) NOT NULL,
  prompt VARCHAR(400) NULL,
  audio TEXT NULL,
  options JSON NOT NULL,
  options_zh JSON NULL,
  answer TINYINT NOT NULL,
  explain_zh VARCHAR(600) NOT NULL,
  UNIQUE KEY uq_question (book_id, no),
  CONSTRAINT fk_questions_book FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE,
  CONSTRAINT fk_questions_group FOREIGN KEY (group_id) REFERENCES qgroups (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE app_meta (
  k VARCHAR(32) NOT NULL PRIMARY KEY,
  v VARCHAR(128) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------- 訪客沙盒
CREATE TABLE sandboxes (
  id CHAR(22) NOT NULL PRIMARY KEY,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ip_hash CHAR(16) NOT NULL,
  KEY idx_last_seen (last_seen_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  sandbox_id CHAR(22) NOT NULL,
  email VARCHAR(120) NOT NULL,
  name VARCHAR(20) NOT NULL,
  phone VARCHAR(16) NOT NULL,
  password_hash VARCHAR(80) NOT NULL,
  verified TINYINT NOT NULL DEFAULT 0,
  verify_token CHAR(43) NULL,
  reset_token CHAR(43) NULL,
  reset_expires DATETIME NULL,
  token_version INT NOT NULL DEFAULT 0,
  failed_attempts TINYINT NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  prefs JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_email (sandbox_id, email),
  CONSTRAINT fk_users_sandbox FOREIGN KEY (sandbox_id) REFERENCES sandboxes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cart_items (
  user_id INT NOT NULL,
  book_id VARCHAR(8) NOT NULL,
  selected TINYINT NOT NULL DEFAULT 1,
  added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, book_id),
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_book FOREIGN KEY (book_id) REFERENCES books (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  order_no VARCHAR(20) NOT NULL,
  status VARCHAR(8) NOT NULL,
  method VARCHAR(12) NOT NULL,
  invoice VARCHAR(8) NOT NULL,
  subtotal INT NOT NULL,
  discount INT NOT NULL,
  total INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_order_no (order_no),
  KEY idx_orders_user (user_id, created_at),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_items (
  order_id INT NOT NULL,
  book_id VARCHAR(8) NOT NULL,
  price INT NOT NULL,
  PRIMARY KEY (order_id, book_id),
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_items_book FOREIGN KEY (book_id) REFERENCES books (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE owned (
  user_id INT NOT NULL,
  book_id VARCHAR(8) NOT NULL,
  source VARCHAR(8) NOT NULL,
  ref VARCHAR(20) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, book_id),
  CONSTRAINT fk_owned_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_owned_book FOREIGN KEY (book_id) REFERENCES books (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE codes (
  sandbox_id CHAR(22) NOT NULL,
  code CHAR(14) NOT NULL,
  book_id VARCHAR(8) NOT NULL,
  issuer VARCHAR(20) NOT NULL,
  used_by INT NULL,
  used_at DATETIME NULL,
  PRIMARY KEY (sandbox_id, code),
  CONSTRAINT fk_codes_sandbox FOREIGN KEY (sandbox_id) REFERENCES sandboxes (id) ON DELETE CASCADE,
  CONSTRAINT fk_codes_book FOREIGN KEY (book_id) REFERENCES books (id),
  CONSTRAINT fk_codes_user FOREIGN KEY (used_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE attempts (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id VARCHAR(8) NOT NULL,
  mode VARCHAR(8) NOT NULL,
  status VARCHAR(12) NOT NULL,
  started_at DATETIME NOT NULL,
  deadline_at DATETIME NULL,
  submitted_at DATETIME NULL,
  current_no SMALLINT NOT NULL DEFAULT 1,
  correct SMALLINT NULL,
  total SMALLINT NULL,
  score SMALLINT NULL,
  KEY idx_attempts_user (user_id, book_id, status),
  CONSTRAINT fk_attempts_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_attempts_book FOREIGN KEY (book_id) REFERENCES books (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE answers (
  attempt_id INT NOT NULL,
  no SMALLINT NOT NULL,
  choice TINYINT NULL,
  flagged TINYINT NOT NULL DEFAULT 0,
  checked TINYINT NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (attempt_id, no),
  CONSTRAINT fk_answers_attempt FOREIGN KEY (attempt_id) REFERENCES attempts (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE feedback (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category VARCHAR(8) NOT NULL,
  book_id VARCHAR(8) NULL,
  qno SMALLINT NULL,
  content VARCHAR(500) NOT NULL,
  reply VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  replied_at DATETIME NULL,
  KEY idx_feedback_user (user_id, created_at),
  CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
