-- REFERENCE ONLY (not run by Spring). Aligned with the CoreHR dbdiagram.io ERD (20 tables).
-- Do NOT run CREATE statements against a DB that already has these tables.

CREATE TABLE IF NOT EXISTS users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn     BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_users_email (email)
);

CREATE TABLE IF NOT EXISTS roles (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(30) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn  BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_roles_name (name)
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id    BIGINT NOT NULL,
  role_id    BIGINT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn  BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (user_id, role_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS departments (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(100) NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn       BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_department_name (department_name)
);

CREATE TABLE IF NOT EXISTS employees (
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id           BIGINT NULL,
  employee_code     VARCHAR(30) NOT NULL,
  full_name         VARCHAR(150) NOT NULL,
  phone             VARCHAR(20),
  date_of_birth     DATE,
  department_id     BIGINT NULL,
  manager_id        BIGINT NULL,
  designation       VARCHAR(100),
  joining_date      DATE,
  employment_status VARCHAR(30) NOT NULL DEFAULT 'ONBOARDING',
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn         BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_employees_code (employee_code),
  UNIQUE KEY uq_employees_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (manager_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS leave_types (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(50) NOT NULL,
  is_paid      BOOLEAN NOT NULL DEFAULT TRUE,
  annual_quota DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn    BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_leave_types_name (name)
);

CREATE TABLE IF NOT EXISTS leave_balances (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id   BIGINT NOT NULL,
  leave_type_id BIGINT NOT NULL,
  year          INT NOT NULL,
  allocated     DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
  used          DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn     BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_leave_balance (employee_id, leave_type_id, year),
  FOREIGN KEY (employee_id) REFERENCES employees(id),
  FOREIGN KEY (leave_type_id) REFERENCES leave_types(id)
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id   BIGINT NOT NULL,
  leave_type_id BIGINT NOT NULL,
  start_date    DATE NOT NULL,
  end_date      DATE NOT NULL,
  total_days    DECIMAL(6, 2) NOT NULL,
  reason        TEXT,
  status        VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn     BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (employee_id) REFERENCES employees(id),
  FOREIGN KEY (leave_type_id) REFERENCES leave_types(id)
);

CREATE TABLE IF NOT EXISTS leave_approvals (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  leave_request_id BIGINT NOT NULL,
  approver_id      BIGINT NOT NULL,
  action           VARCHAR(30) NOT NULL,
  remarks          TEXT,
  action_date      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn        BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (leave_request_id) REFERENCES leave_requests(id),
  FOREIGN KEY (approver_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS expense_claims (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id  BIGINT NOT NULL,
  category     VARCHAR(50) NOT NULL,
  amount       DECIMAL(12, 2) NOT NULL,
  expense_date DATE NOT NULL,
  description  TEXT,
  receipt_url  VARCHAR(500),
  status       VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn    BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS expense_approvals (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  expense_id  BIGINT NOT NULL,
  approver_id BIGINT NOT NULL,
  action      VARCHAR(30) NOT NULL,
  remarks     TEXT,
  action_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn   BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (expense_id) REFERENCES expense_claims(id),
  FOREIGN KEY (approver_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS expense_payments (
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  expense_id        BIGINT NOT NULL,
  paid_amount       DECIMAL(12, 2) NOT NULL,
  payment_date      DATE NOT NULL,
  payment_reference VARCHAR(100),
  processed_by      BIGINT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn         BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (expense_id) REFERENCES expense_claims(id),
  FOREIGN KEY (processed_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS checklist_templates (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  task_name       VARCHAR(150) NOT NULL,
  lifecycle_type  VARCHAR(30) NOT NULL,
  sequence_number INT NOT NULL DEFAULT 1,
  mandatory       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn       BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS employee_checklists (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id  BIGINT NOT NULL,
  template_id  BIGINT NOT NULL,
  assigned_to  BIGINT NULL,
  status       VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  remarks      TEXT,
  completed_at TIMESTAMP NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn    BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (employee_id) REFERENCES employees(id),
  FOREIGN KEY (template_id) REFERENCES checklist_templates(id),
  FOREIGN KEY (assigned_to) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS assets (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id   BIGINT NULL,
  asset_name    VARCHAR(100) NOT NULL,
  serial_number VARCHAR(100),
  assigned_at   DATE,
  returned_at   DATE,
  status        VARCHAR(30),
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn     BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS salary_details (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id    BIGINT NOT NULL,
  base_salary    DECIMAL(12, 2) NOT NULL,
  effective_from DATE NOT NULL,
  effective_to   DATE NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn      BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS payroll (
  id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id          BIGINT NOT NULL,
  month                INT NOT NULL,
  year                 INT NOT NULL,
  base_salary          DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  lop_days             DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
  lop_amount           DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  reimbursement_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  deduction_amount     DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  net_pay              DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  status               VARCHAR(30),
  finalized_at         TIMESTAMP NULL,
  created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn            BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_payroll_period (employee_id, year, month),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS payroll_items (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  payroll_id     BIGINT NOT NULL,
  component_name VARCHAR(100) NOT NULL,
  component_type VARCHAR(30) NOT NULL,
  amount         DECIMAL(12, 2) NOT NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn      BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (payroll_id) REFERENCES payroll(id)
);

CREATE TABLE IF NOT EXISTS payslips (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  payroll_id   BIGINT NOT NULL,
  file_url     VARCHAR(500),
  generated_at TIMESTAMP NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn    BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (payroll_id) REFERENCES payroll(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT NULL,
  action      VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100),
  entity_id   BIGINT NULL,
  details     JSON,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_yn   BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (user_id) REFERENCES users(id),
  KEY idx_audit_entity (entity_type, entity_id, active_yn)
);
