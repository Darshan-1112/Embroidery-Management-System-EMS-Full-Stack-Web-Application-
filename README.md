# EMS — Embroidery Management System

Full-stack project: **Node.js + Express** backend, **React + Vite** frontend, **MySQL** database.

---

## Prerequisites

Make sure these are installed on your machine:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| MySQL / MariaDB | 10.4+ | https://www.apachefriends.org (XAMPP) |
| npm | comes with Node.js | — |

---

## 1 — Database Setup

1. Start **MySQL** (via XAMPP or any MySQL server)
2. Open **phpMyAdmin** → `http://localhost/phpmyadmin`
3. Create a new database named `ems_db`
4. Click **Import** → choose `database/ems_db.sql` → click **Go**

Or via MySQL CLI:
```bash
mysql -u root -p -e "CREATE DATABASE ems_db;"
mysql -u root -p ems_db < database/ems_db.sql
```

---

## 2 — Backend Setup

```bash
cd backend
npm install
```

Edit `backend/.env` if your MySQL password is not empty:
```
DB_PASSWORD=your_mysql_password
```

Start the backend:
```bash
npm start
```

Backend runs at: **http://localhost:5000**

---

## 3 — Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 4 — Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@gmail.com | admin123 |
| Supervisor | ravi@ems.in | password123 |
| Operator | arjun@ems.in | password123 |

---

## Project Structure

```
EMS/
├── backend/                  ← Node.js + Express API
│   ├── server.js             ← Entry point
│   ├── .env                  ← Environment config
│   └── src/
│       ├── app.js            ← Express app setup
│       ├── config/
│       │   ├── db.js         ← MySQL connection pool
│       │   └── jwt.js        ← JWT config
│       ├── middleware/
│       │   ├── authenticate.js  ← JWT auth guard
│       │   ├── errorHandler.js  ← Global error handler
│       │   └── validate.js      ← Request validation
│       ├── controllers/      ← Request handlers (one per resource)
│       ├── services/         ← Business logic
│       └── routes/           ← Route definitions
│
├── frontend/                 ← React + Vite + Tailwind
│   └── src/
│       ├── api/client.js     ← Axios API client
│       ├── pages/            ← Page components
│       └── components/       ← Shared components
│
└── database/
    └── ems_db.sql            ← Full database dump
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/login | Login |
| GET | /api/dashboard/stats | Dashboard stats |
| GET/POST/PUT/DELETE | /api/employees | Employee CRUD |
| GET/POST/PUT/DELETE | /api/machines | Machine CRUD |
| GET/POST/PUT/DELETE | /api/designs | Design CRUD |
| GET/POST/PUT/DELETE | /api/orders | Order CRUD |
| POST | /api/orders/:id/invoice | Generate invoice |
| GET/PUT | /api/invoices | Invoice management |
| GET | /api/invoices/:id/pdf | Download PDF |
| GET/POST/PUT/DELETE | /api/threads | Thread inventory |
| POST | /api/threads/:id/adjust | Adjust stock |
| GET/POST/PUT/DELETE | /api/production-logs | Production logs |
