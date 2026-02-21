-- ============================================================
--  VINAYAKA CHAVITHI DONATIONS — MySQL Schema
--  Sri Ganesh Seva Samithi, Vinayaka Nagar, ObulavariPalli
--  Run this once before starting the Node.js server.
-- ============================================================

CREATE DATABASE IF NOT EXISTS vinayaka_donations
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vinayaka_donations;

-- ── donor_types ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS donor_types (
  id          TINYINT UNSIGNED  AUTO_INCREMENT PRIMARY KEY,
  type_name   VARCHAR(50)       NOT NULL UNIQUE,
  created_at  TIMESTAMP         DEFAULT CURRENT_TIMESTAMP
);

-- ── donors ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS donors (
  id             INT UNSIGNED     AUTO_INCREMENT PRIMARY KEY,
  donor_code     VARCHAR(12)      NOT NULL UNIQUE  COMMENT 'e.g. DNR-001',
  first_name     VARCHAR(100)     NOT NULL,
  last_name      VARCHAR(100)     DEFAULT NULL,
  phone          VARCHAR(20)      DEFAULT NULL,
  email          VARCHAR(150)     DEFAULT NULL,
  donor_type_id  TINYINT UNSIGNED NOT NULL DEFAULT 1,
  city           VARCHAR(100)     DEFAULT NULL,
  address        TEXT             DEFAULT NULL,
  is_active      TINYINT(1)       NOT NULL DEFAULT 1,
  created_at     TIMESTAMP        DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_type_id) REFERENCES donor_types(id) ON DELETE RESTRICT,
  INDEX idx_code   (donor_code),
  INDEX idx_phone  (phone),
  INDEX idx_active (is_active)
);

-- ── purposes ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS purposes (
  id            TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  purpose_name  VARCHAR(100)     NOT NULL UNIQUE,
  created_at    TIMESTAMP        DEFAULT CURRENT_TIMESTAMP
);

-- ── donations ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS donations (
  id              INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
  donation_code   VARCHAR(12)     NOT NULL UNIQUE  COMMENT 'e.g. DON-001',
  donor_id        INT UNSIGNED    NOT NULL,
  purpose_id      TINYINT UNSIGNED NOT NULL,
  donation_date   DATE            NOT NULL,
  fiscal_year     YEAR            NOT NULL,
  amount          DECIMAL(12,2)   NOT NULL CHECK (amount > 0),
  payment_mode    ENUM('Cash','UPI','NEFT','Cheque','RTGS') NOT NULL DEFAULT 'Cash',
  transaction_ref VARCHAR(100)    DEFAULT NULL,
  status          ENUM('Received','Pending','Failed') NOT NULL DEFAULT 'Received',
  receipt_no      VARCHAR(20)     DEFAULT NULL,
  remarks         TEXT            DEFAULT NULL,
  created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_id)   REFERENCES donors(id)   ON DELETE RESTRICT,
  FOREIGN KEY (purpose_id) REFERENCES purposes(id) ON DELETE RESTRICT,
  INDEX idx_code       (donation_code),
  INDEX idx_donor      (donor_id),
  INDEX idx_date       (donation_date),
  INDEX idx_year       (fiscal_year),
  INDEX idx_status     (status)
);

-- ── VIEW: v_donations_full ────────────────────────────────────
CREATE OR REPLACE VIEW v_donations_full AS
SELECT
  d.id,
  d.donation_code,
  d.donor_id,
  dn.donor_code                                   AS donor_code_ref,
  TRIM(CONCAT(dn.first_name,' ',COALESCE(dn.last_name,''))) AS donor_name,
  dt.type_name                                    AS donor_type,
  p.purpose_name                                  AS purpose,
  d.donation_date,
  d.fiscal_year,
  d.amount,
  d.payment_mode,
  d.transaction_ref,
  d.status,
  d.receipt_no,
  d.remarks,
  d.created_at
FROM donations d
JOIN donors      dn ON d.donor_id   = dn.id
JOIN donor_types dt ON dn.donor_type_id = dt.id
JOIN purposes    p  ON d.purpose_id = p.id;

-- ── VIEW: v_yearly_summary ────────────────────────────────────
CREATE OR REPLACE VIEW v_yearly_summary AS
SELECT
  fiscal_year,
  COUNT(DISTINCT donor_id)   AS total_donors,
  COUNT(id)                  AS total_donations,
  SUM(amount)                AS total_amount,
  ROUND(AVG(amount), 2)      AS avg_amount,
  MAX(amount)                AS max_amount,
  MIN(amount)                AS min_amount
FROM donations
WHERE status = 'Received'
GROUP BY fiscal_year
ORDER BY fiscal_year;

-- ── Seed lookup tables (required before adding records) ───────
INSERT IGNORE INTO donor_types (type_name) VALUES
  ('Individual'), ('Family'), ('Corporate'), ('Trust');

INSERT IGNORE INTO purposes (purpose_name) VALUES
  ('Pooja Expenses'), ('Decorations'), ('Prasadam'),
  ('Sound System'), ('Pandal'), ('General');
