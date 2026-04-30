DROP DATABASE IF EXISTS employee_mgmt;
CREATE DATABASE employee_mgmt;
USE employee_mgmt;

CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_dept_name (name)
);

CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  department_id INT DEFAULT NULL,
  salary DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_emp_email (email),
  CONSTRAINT fk_department FOREIGN KEY (department_id)
    REFERENCES departments(id) ON DELETE SET NULL
);

INSERT INTO departments (name, created_at, updated_at) VALUES
  ('IT', NOW(), NOW()),
  ('HR', NOW(), NOW()),
  ('Finance', NOW(), NOW()),
  ('Marketing', NOW(), NOW()),
  ('Operations', NOW(), NOW())
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO employees (name, email, department_id, salary, created_at, updated_at) VALUES
  ('Alice Johnson',  'alice@example.com',   1, 1200000.00, NOW(), NOW()),
  ('Bob Smith',      'bob@example.com',     2,  650000.00, NOW(), NOW()),
  ('Charlie Brown',  'charlie@example.com', 3,  850000.00, NOW(), NOW()),
  ('Diana Prince',   'diana@example.com',   1, 1100000.00, NOW(), NOW()),
  ('Edward Norton',  'edward@example.com',  4,  750000.00, NOW(), NOW())
ON DUPLICATE KEY UPDATE salary = VALUES(salary),
                        department_id = VALUES(department_id);

UPDATE employees
SET salary = 1400000.00
WHERE email = 'alice@example.com';

UPDATE employees SET department_id = 5 WHERE email = 'bob@example.com';
UPDATE employees SET department_id = 1 WHERE email = 'charlie@example.com';

DELETE FROM employees
WHERE email = 'edward@example.com';

SELECT
  e.id,
  e.name,
  e.email,
  e.salary,
  d.name AS department
FROM employees e
JOIN departments d ON d.id = e.department_id
WHERE d.name = 'IT'
ORDER BY e.name;

SELECT
  e.id,
  e.name,
  e.email,
  e.salary,
  d.name AS department
FROM employees e
LEFT JOIN departments d ON d.id = e.department_id
ORDER BY e.salary DESC
LIMIT 5;

SELECT
  id,
  name,
  email,
  salary
FROM employees
WHERE name LIKE 'A%'
ORDER BY name;

SELECT
  e.id,
  e.name AS employee_name,
  e.email,
  e.salary,
  COALESCE(d.name, 'Unassigned') AS department
FROM employees e
LEFT JOIN departments d ON d.id = e.department_id
ORDER BY e.name;

SELECT
  d.id,
  d.name AS department,
  COUNT(e.id) AS employee_count
FROM departments d
LEFT JOIN employees e ON e.department_id = d.id
GROUP BY d.id, d.name
ORDER BY d.name;

SELECT
  d.name AS department,
  COUNT(e.id) AS employee_count
FROM departments d
LEFT JOIN employees e ON e.department_id = d.id
GROUP BY d.id, d.name
ORDER BY employee_count DESC;

SELECT
  d.name AS department,
  ROUND(AVG(e.salary), 2) AS avg_salary,
  COUNT(e.id) AS employee_count
FROM departments d
LEFT JOIN employees e ON e.department_id = d.id
GROUP BY d.id, d.name
ORDER BY avg_salary DESC;

SELECT
  d.name AS department,
  COUNT(e.id) AS employee_count
FROM departments d
JOIN employees e ON e.department_id = d.id
GROUP BY d.id, d.name
HAVING COUNT(e.id) > 10
ORDER BY employee_count DESC;