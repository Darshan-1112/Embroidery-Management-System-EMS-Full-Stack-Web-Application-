import pool from '../config/db.js';
import authService from '../services/authService.js';

/**
 * EmployeeController — mirrors EmployeesController.cs
 * Route: /api/employees
 */
const employeeController = {
  /**
   * GET /api/employees
   * Mirrors: GetAll()
   */
  async getAll(req, res, next) {
    try {
      const [rows] = await pool.query(
        'SELECT id, name, email, phone, role, shift, status, joined_at, created_at FROM employees ORDER BY name'
      );

      const result = rows.map((e) => ({
        id: e.id,
        name: e.name,
        email: e.email,
        phone: e.phone,
        role: e.role,
        shift: e.shift,
        status: e.status,
        joinedAt: e.joined_at ? e.joined_at.toISOString().split('T')[0] : null,
        createdAt: e.created_at
          ? e.created_at.toISOString().replace('T', ' ').substring(0, 19)
          : null,
      }));

      return res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/employees/:id
   * Mirrors: GetOne(int id)
   */
  async getOne(req, res, next) {
    try {
      const [rows] = await pool.query(
        'SELECT id, name, email, phone, role, shift, status, joined_at, created_at FROM employees WHERE id = ?',
        [req.params.id]
      );

      if (!rows[0]) return res.status(404).json({ message: 'Employee not found' });

      return res.status(200).json(rows[0]);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/employees/:id/dashboard
   * Mirrors: GetEmployeeDashboard(int id)
   */
  async getDashboard(req, res, next) {
    try {
      const id = parseInt(req.params.id);

      const [empRows] = await pool.query('SELECT * FROM employees WHERE id = ?', [id]);
      const employee = empRows[0];
      if (!employee) return res.status(404).json({ message: 'Employee not found' });

      // Find most recently used machine in last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const [recentLogs] = await pool.query(
        'SELECT machine_id FROM production_logs WHERE employee_id = ? AND log_date >= ? ORDER BY log_date DESC LIMIT 1',
        [id, sevenDaysAgo.toISOString().split('T')[0]]
      );
      const recentMachineId = recentLogs[0]?.machine_id || null;

      let assignedMachine = null;
      if (recentMachineId) {
        const [mRows] = await pool.query('SELECT * FROM machines WHERE id = ?', [recentMachineId]);
        assignedMachine = mRows[0] || null;
      }

      // Get current job for that machine
      let currentJob = null;
      if (assignedMachine?.assigned_job) {
        const [jRows] = await pool.query(
          `SELECT jo.*, d.name AS design_name
           FROM job_orders jo
           LEFT JOIN designs d ON jo.design_id = d.id
           WHERE jo.id = ?`,
          [assignedMachine.assigned_job]
        );
        const job = jRows[0];
        if (job) {
          currentJob = {
            id: job.id,
            clientName: job.client_name,
            design: job.design_name,
            targetQty: job.target_qty,
            completedQty: job.completed_qty,
            deadline: job.deadline,
            progress:
              job.target_qty > 0
                ? Math.round((job.completed_qty / job.target_qty) * 100)
                : 0,
          };
        }
      }

      // Today's production stats
      const today = new Date().toISOString().split('T')[0];
      const [todayLogs] = await pool.query(
        'SELECT start_stitch, end_stitch FROM production_logs WHERE employee_id = ? AND log_date = ?',
        [id, today]
      );
      const todayStitches = todayLogs.reduce(
        (sum, l) => sum + (l.end_stitch - l.start_stitch),
        0
      );

      return res.status(200).json({
        employee: {
          id: employee.id,
          name: employee.name,
          role: employee.role,
          shift: employee.shift,
        },
        machine: assignedMachine
          ? {
              id: assignedMachine.id,
              name: assignedMachine.name,
              brand: assignedMachine.brand,
              headCount: assignedMachine.head_count,
              status: assignedMachine.status,
              rpm: assignedMachine.rpm,
            }
          : null,
        currentJob,
        todayStitches,
        logsSubmitted: todayLogs.length,
        shift: employee.shift,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/employees/:id/logs
   * Mirrors: GetEmployeeLogs(int id)
   */
  async getLogs(req, res, next) {
    try {
      const [rows] = await pool.query(
        `SELECT pl.id, pl.log_date, pl.machine_id, m.name AS machine_name,
                pl.shift, pl.start_stitch, pl.end_stitch,
                (pl.end_stitch - pl.start_stitch) AS stitches_done,
                pl.notes, pl.created_at
         FROM production_logs pl
         LEFT JOIN machines m ON pl.machine_id = m.id
         WHERE pl.employee_id = ?
         ORDER BY pl.log_date DESC, pl.created_at DESC
         LIMIT 50`,
        [req.params.id]
      );

      const result = rows.map((r) => ({
        id: r.id,
        machineId: r.machine_id,
        machineName: r.machine_name || 'Unknown',
        shift: r.shift,
        logDate: r.log_date instanceof Date ? r.log_date.toISOString().split('T')[0] : r.log_date,
        startStitch: r.start_stitch ?? 0,
        endStitch: r.end_stitch ?? 0,
        stitchesDone: r.stitches_done ?? 0,
        notes: r.notes,
        createdAt: r.created_at instanceof Date
          ? r.created_at.toISOString().replace('T', ' ').substring(0, 19)
          : r.created_at,
      }));

      return res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/employees/register  (public — no auth)
   * Mirrors: Register([FromBody] Employee employee)
   * Forces role = operator
   */
  async register(req, res, next) {
    try {
      const { name, email, phone, shift, password, passwordHash } = req.body;
      const rawPassword = password || passwordHash;

      if (!rawPassword) {
        return res.status(400).json({ message: 'Password is required' });
      }

      const [existing] = await pool.query(
        'SELECT id FROM employees WHERE email = ?',
        [email]
      );
      if (existing[0]) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const hash = await authService.hashPassword(rawPassword);
      const today = new Date().toISOString().split('T')[0];

      const [result] = await pool.query(
        'INSERT INTO employees (name, email, password_hash, role, shift, phone, status, joined_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [name, email, hash, 'operator', shift || 'Morning', phone || null, 'active', today]
      );

      return res.status(200).json({
        id: result.insertId,
        name,
        email,
        phone: phone || null,
        role: 'operator',
        shift: shift || 'Morning',
        status: 'active',
        joinedAt: today,
        message: 'Registration successful',
      });
    } catch (err) {
      console.error('Register error:', err.message, err.stack);
      next(err);
    }
  },

  /**
   * POST /api/employees  (admin — requires auth)
   * Mirrors: Create([FromBody] Employee employee)
   */
  async create(req, res, next) {
    try {
      const { name, email, phone, role, shift, status, password, passwordHash } = req.body;
      const rawPassword = password || passwordHash;

      if (!rawPassword) {
        return res.status(400).json({ message: 'Password is required' });
      }

      const hash = await authService.hashPassword(rawPassword);
      const today = new Date().toISOString().split('T')[0];
      const normalizedRole = (role || 'operator').toLowerCase();
      const normalizedStatus = (status || 'active').toLowerCase();

      const [result] = await pool.query(
        'INSERT INTO employees (name, email, password_hash, role, shift, phone, status, joined_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [name, email, hash, normalizedRole, shift || 'Morning', phone || null, normalizedStatus, today]
      );

      return res.status(200).json({
        id: result.insertId,
        name,
        email,
        phone: phone || null,
        role: normalizedRole,
        shift: shift || 'Morning',
        status: normalizedStatus,
        joinedAt: today,
      });
    } catch (err) {
      console.error('Create employee error:', err.message, err.innerException?.message);
      next(err);
    }
  },

  /**
   * PUT /api/employees/:id
   * Mirrors: Update(int id, [FromBody] EmployeeUpdateDto dto)
   */
  async update(req, res, next) {
    try {
      const id = parseInt(req.params.id);
      const { name, email, phone, role, shift, status } = req.body;

      const [existing] = await pool.query('SELECT * FROM employees WHERE id = ?', [id]);
      if (!existing[0]) {
        return res.status(404).json({ message: 'Employee not found' });
      }

      // Check email uniqueness if changed
      if (email !== existing[0].email) {
        const [dup] = await pool.query(
          'SELECT id FROM employees WHERE email = ? AND id != ?',
          [email, id]
        );
        if (dup[0]) {
          return res.status(400).json({ message: 'Email already exists' });
        }
      }

      await pool.query(
        'UPDATE employees SET name=?, email=?, role=?, shift=?, status=?, phone=?, updated_at=NOW() WHERE id=?',
        [
          name,
          email,
          role.toLowerCase(),
          shift,
          status.toLowerCase(),
          phone || existing[0].phone,
          id,
        ]
      );

      const [updated] = await pool.query('SELECT * FROM employees WHERE id = ?', [id]);
      const e = updated[0];

      return res.status(200).json({
        id: e.id,
        name: e.name,
        email: e.email,
        phone: e.phone,
        role: e.role,
        shift: e.shift,
        status: e.status,
        joinedAt: e.joined_at ? e.joined_at.toISOString().split('T')[0] : null,
      });
    } catch (err) {
      console.error('Update employee error:', err.message);
      next(err);
    }
  },

  /**
   * DELETE /api/employees/:id
   * Mirrors: Delete(int id)
   */
  async delete(req, res, next) {
    try {
      const id = parseInt(req.params.id);

      const [emp] = await pool.query('SELECT id FROM employees WHERE id = ?', [id]);
      if (!emp[0]) {
        return res.status(404).json({ message: 'Employee not found' });
      }

      const [logs] = await pool.query(
        'SELECT id FROM production_logs WHERE employee_id = ? LIMIT 1',
        [id]
      );
      if (logs[0]) {
        return res.status(400).json({
          message: 'Cannot delete employee with production logs. Deactivate instead.',
        });
      }

      await pool.query('DELETE FROM employees WHERE id = ?', [id]);

      return res.status(200).json({ message: 'Employee deleted successfully' });
    } catch (err) {
      next(err);
    }
  },
};

export default employeeController;
