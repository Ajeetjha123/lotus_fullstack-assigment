# JavaScript Assignment

## Overview

This Docs file contains solutions to the following JavaScript problems:

### 1. setTimeout with var vs let

- Demonstrates why `var` prints `3 3 3`
- Fix using `let` and IIFE

### 2. createCounter()

- Implemented using closures
- Supports increment, decrement, and getValue

### 3. Array to Object Conversion

- Implemented using `reduce()` and `forEach()`

# Assignment — Full Stack Employee Management System

A full-stack application built with **MySQL**, **Node.js (Express)**, and **React (Vite + Tailwind CSS)**.

---

## What I Built

### Part 1 — SQL (`backend/scripts/db.sql`)

**Tables & Constraints**

- Created `departments` table — `id`, `name` (unique)
- Created `employees` table — `id`, `name`, `email` (unique), `department_id`, `salary`
- Added `CHECK (salary > 0)` constraint on salary
- Added index on `email` column

**Insert / Update / Delete**

- Inserted 5 sample departments
- Inserted 5 sample employees
- Updated salary for one employee
- Updated department assignments for employees
- Deleted an employee by email

**Queries Written**

- All employees in the "IT" department
- Top 5 highest-paid employees
- Employees whose name starts with 'A'
- Employees with their department names (JOIN)
- All departments even if they have no employees (LEFT JOIN)
- Employee count per department
- Average salary per department
- Departments with more than 10 employees

---

### Part 2 — Node.js API (`backend/`)

Built a modular REST API with Express.js connected to MySQL via Sequelize ORM.

**Routes built:**

| Method             | Endpoint                            | Description                        |
| ------------------ | ----------------------------------- | ---------------------------------- |
| POST               | `/api/auth/register`                | Register                           |
| POST               | `/api/auth/login`                   | Login                              |
| GET / POST         | `/api/departments`                  | Get all / Create department        |
| GET / PUT / DELETE | `/api/departments/:id`              | Get one / Update / Delete          |
| GET                | `/api/departments/stats/count`      | Employee count per department      |
| GET                | `/api/departments/stats/avg-salary` | Average salary per department      |
| GET / POST         | `/api/employees`                    | Get all (with dept names) / Create |
| GET / PUT / DELETE | `/api/employees/:id`                | Get one / Update / Delete          |
| GET                | `/api/employees/stats/highest-paid` | Highest paid employee              |

**Additional features:**

- Global error handler middleware
- JWT authentication (register + login)
- Protected employee routes using Bearer token
- Request validation inside controllers
- Modular structure — each feature has its own `model`, `controller`, and `routes` file

---

### Part 3 — React App (`frontend/`)

Built a React web app using Vite and Tailwind CSS.

**Two modules:**

- **Employees** — list, add, edit, delete with search
- **Departments** — list, add, edit, delete with stats

**Each module includes:**

- List page with a data table
- Create form in a modal
- Edit form pre-filled with existing data
- Inline delete confirmation (no browser pop-ups)
- Form validation with field-level error messages

**Other things done:**

- JWT login/register flow with token stored in localStorage
- Protected routes — redirects to login if not authenticated
- Dashboard with stats — total employees, departments, highest salary, dept breakdown
- Toast notifications for success and error actions
- Salaries displayed in Indian Rupees (₹)

---

## How to Run

### 1. Database

```bash
mysql -u root -p < backend/scripts/db.sql
```

### 2. Backend

```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## .env Setup

**`backend/.env.example`**

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=employee_mgmt
JWT_SECRET=any_long_random_string
JWT_EXPIRES_IN=7d
```

**`frontend/.env.example`**

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Folder Structure

```
assigment/
├── backend/
│   ├── scripts/db.sql
│   ├── src/
│   │   ├── config/        # DB connection & sync
│   │   ├── middleware/    # auth, error handler
│   │   └── modules/
│   │       ├── auth/
│   │       ├── departments/
│   │       └── employees/
│   └── .env
└── frontend/
    ├── src/
    │   ├── api/
    │   ├── context/
    │   ├── components/
    │   └── pages/
    └── .env
```
