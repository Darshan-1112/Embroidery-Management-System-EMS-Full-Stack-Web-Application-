import pool from '../config/db.js';

const _format = (r) => ({
  id: r.id,
  machineId: r.machine_id,
  machineName: r.machine_name,
  employeeId: r.employee_id,
  employeeName: r.employee_name,
  shift: r.shift,
  logDate: r.log_date instanceof Date ? r.log_date.toISOString().split('T')[0] : r.log_date,
  startStitch: r.start_stitch,
  endStitch: r.end_stitch,
  totalStitches: r.total_stitches,
  notes: r.notes,
  createdAt: r.created_at,
});

const JOIN_QUERY = `
  SELECT pl.id,
         pl.machine_id,
         COALESCE(m.name, 'Unknown') AS machine_name,
         pl.employee_id,
         COALESCE(e.name, 'Unknown') AS employee_name,
         pl.shift,
         pl.log_date,
         pl.start_stitch,
         pl.end_stitch,
         (pl.end_stitch - pl.start_stitch) AS total_stitches,
         pl.notes,
         pl.created_at
  FROM production_logs pl
  LEFT JOIN machines m ON pl.machine_id = m.id
  LEFT JOIN employees e ON pl.employee_id = e.id
`;

const productionLogController = {
  async getAll(req, res, next) {
    try {
      const { machineId, shift } = req.query;
      let where = 'WHERE 1=1';
      const params = [];

      if (machineId) { where += ' AND pl.machine_id = ?'; params.push(machineId); }
      if (shift) { where += ' AND pl.shift = ?'; params.push(shift); }

      const [rows] = await pool.query(`${JOIN_QUERY} ${where} ORDER BY pl.log_date DESC, pl.created_at DESC`, params);
      return res.status(200).json(rows.map(_format));
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const [rows] = await pool.query(`${JOIN_QUERY} WHERE pl.id = ?`, [req.params.id]);
      if (!rows[0]) return res.status(404).json({ message: 'Production log not found' });
      return res.status(200).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const machine_id = req.body.machine_id ?? req.body.machineId;
      const employee_id = req.body.employee_id ?? req.body.employeeId;
      const log_date = req.body.log_date ?? req.body.logDate;
      const start_stitch = req.body.start_stitch ?? req.body.startStitch ?? 0;
      const end_stitch = req.body.end_stitch ?? req.body.endStitch;
      const { shift, notes } = req.body;

      const [result] = await pool.query(
        'INSERT INTO production_logs (machine_id, employee_id, shift, log_date, start_stitch, end_stitch, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [machine_id, employee_id, shift, log_date, start_stitch, end_stitch, notes || null]
      );

      const [rows] = await pool.query(`${JOIN_QUERY} WHERE pl.id = ?`, [result.insertId]);
      return res.status(201).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT id FROM production_logs WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Production log not found' });

      const machine_id = req.body.machine_id ?? req.body.machineId;
      const employee_id = req.body.employee_id ?? req.body.employeeId;
      const log_date = req.body.log_date ?? req.body.logDate;
      const start_stitch = req.body.start_stitch ?? req.body.startStitch;
      const end_stitch = req.body.end_stitch ?? req.body.endStitch;
      const { shift, notes } = req.body;

      await pool.query(
        'UPDATE production_logs SET machine_id=?, employee_id=?, shift=?, log_date=?, start_stitch=?, end_stitch=?, notes=? WHERE id=?',
        [machine_id, employee_id, shift, log_date, start_stitch, end_stitch, notes || null, req.params.id]
      );

      const [rows] = await pool.query(`${JOIN_QUERY} WHERE pl.id = ?`, [req.params.id]);
      return res.status(200).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT id FROM production_logs WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Production log not found' });

      await pool.query('DELETE FROM production_logs WHERE id = ?', [req.params.id]);
      return res.status(200).json({ message: 'Production log deleted successfully' });
    } catch (err) { next(err); }
  },
};

export default productionLogController;
