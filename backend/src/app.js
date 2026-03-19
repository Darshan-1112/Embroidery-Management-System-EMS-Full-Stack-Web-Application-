import express from 'express';
import cors from 'cors';

import errorHandler from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import employeeRoutes from './routes/employees.js';
import machineRoutes from './routes/machines.js';
import designRoutes from './routes/designs.js';
import orderRoutes from './routes/orders.js';
import invoiceRoutes from './routes/invoices.js';
import productionLogRoutes from './routes/productionLogs.js';
import threadRoutes from './routes/threads.js';
import dashboardRoutes from './routes/dashboard.js';

const app = express();

// ── CORS ─────────────────────────────────────────────────────────────────────
// Mirrors Program.cs CORS policy "AllowFrontend"
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/machines', machineRoutes);
app.use('/api/designs', designRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/production-logs', productionLogRoutes);
app.use('/api/threads', threadRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ── Global error handler (must be last) ──────────────────────────────────────
// Mirrors ExceptionMiddleware.cs
app.use(errorHandler);

export default app;
