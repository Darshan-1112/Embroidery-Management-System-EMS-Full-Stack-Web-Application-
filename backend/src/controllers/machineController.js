import pool from '../config/db.js';

const _format = (m) => ({
  id: m.id,
  name: m.name,
  brand: m.brand,
  headCount: m.head_count,
  status: m.status,
  assignedJob: m.assigned_job,
  rpm: m.rpm,
  stitchToday: m.stitch_today,
  createdAt: m.created_at,
  updatedAt: m.updated_at,
});

const machineController = {
  async getAll(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM machines ORDER BY id');
      return res.status(200).json(rows.map(_format));
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM machines WHERE id = ?', [req.params.id]);
      if (!rows[0]) return res.status(404).json({ message: 'Machine not found' });
      return res.status(200).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const { id, name, brand, status } = req.body;
      const head_count = req.body.head_count ?? req.body.headCount;
      const assigned_job = req.body.assigned_job ?? req.body.assignedJob;
      const rpm = req.body.rpm ?? 0;
      const stitch_today = req.body.stitch_today ?? req.body.stitchToday ?? 0;

      if (assigned_job) {
        const [job] = await pool.query('SELECT id FROM job_orders WHERE id = ?', [assigned_job]);
        if (!job[0]) return res.status(400).json({ message: `Job order '${assigned_job}' does not exist` });
      }

      await pool.query(
        'INSERT INTO machines (id, name, brand, head_count, status, assigned_job, rpm, stitch_today) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [id, name, brand || null, head_count || 1, status || 'Idle', assigned_job || null, rpm, stitch_today]
      );

      const [rows] = await pool.query('SELECT * FROM machines WHERE id = ?', [id]);
      return res.status(201).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const { id, name, brand, status } = req.body;
      const head_count = req.body.head_count ?? req.body.headCount;
      const assigned_job = req.body.assigned_job ?? req.body.assignedJob;
      const rpm = req.body.rpm ?? 0;
      const stitch_today = req.body.stitch_today ?? req.body.stitchToday ?? 0;

      if (id && id !== req.params.id) return res.status(400).json({ message: 'ID mismatch' });

      const [existing] = await pool.query('SELECT id FROM machines WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Machine not found' });

      if (assigned_job) {
        const [job] = await pool.query('SELECT id FROM job_orders WHERE id = ?', [assigned_job]);
        if (!job[0]) return res.status(400).json({ message: `Job order '${assigned_job}' does not exist` });
      }

      await pool.query(
        'UPDATE machines SET name=?, brand=?, head_count=?, status=?, assigned_job=?, rpm=?, stitch_today=?, updated_at=NOW() WHERE id=?',
        [name, brand || null, head_count, status, assigned_job || null, rpm, stitch_today, req.params.id]
      );

      const [rows] = await pool.query('SELECT * FROM machines WHERE id = ?', [req.params.id]);
      return res.status(200).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async updateStatus(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT id FROM machines WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Machine not found' });

      await pool.query('UPDATE machines SET status=?, updated_at=NOW() WHERE id=?', [req.body.status, req.params.id]);

      const [rows] = await pool.query('SELECT * FROM machines WHERE id = ?', [req.params.id]);
      return res.status(200).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT id FROM machines WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Machine not found' });

      const [orders] = await pool.query('SELECT id FROM job_orders WHERE machine_id = ? LIMIT 1', [req.params.id]);
      if (orders[0]) {
        return res.status(400).json({ message: 'Cannot delete machine that is assigned to job orders. Please unassign the machine first.' });
      }

      await pool.query('DELETE FROM machines WHERE id = ?', [req.params.id]);
      return res.status(204).send();
    } catch (err) { next(err); }
  },
};

export default machineController;
