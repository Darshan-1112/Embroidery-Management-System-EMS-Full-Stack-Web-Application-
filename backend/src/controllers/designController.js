import pool from '../config/db.js';

/**
 * DesignController — mirrors DesignsController.cs
 * Route: /api/designs
 */
const designController = {
  // Maps a DB row to the camelCase shape the frontend expects
  _format(d) {
    return {
      id: d.id,
      name: d.name,
      category: d.category,
      totalStitches: d.total_stitches ?? 0,
      numColors: d.num_colors ?? 0,
      thumbEmoji: d.thumb_emoji ?? '?',
      createdAt: d.created_at,
      updatedAt: d.updated_at,
    };
  },

  /**
   * GET /api/designs
   * Mirrors: GetAll()
   */
  async getAll(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM designs ORDER BY created_at DESC');
      return res.status(200).json(rows.map(designController._format));
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/designs/:id
   * Mirrors: GetOne(string id)
   */
  async getOne(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM designs WHERE id = ?', [req.params.id]);
      if (!rows[0]) return res.status(404).json({ message: 'Design not found' });
      return res.status(200).json(designController._format(rows[0]));
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/designs
   * Mirrors: Create([FromBody] Design design)
   */
  async create(req, res, next) {
    try {
      // Accept both camelCase (frontend) and snake_case
      const id = req.body.id;
      const name = req.body.name;
      const category = req.body.category;
      const total_stitches = req.body.total_stitches ?? req.body.totalStitches;
      const num_colors = req.body.num_colors ?? req.body.numColors;
      const thumb_emoji = req.body.thumb_emoji ?? req.body.thumbEmoji;

      const [dup] = await pool.query('SELECT id FROM designs WHERE id = ?', [id]);
      if (dup[0]) {
        return res.status(400).json({ message: 'Design ID already exists' });
      }

      await pool.query(
        'INSERT INTO designs (id, name, category, total_stitches, num_colors, thumb_emoji) VALUES (?, ?, ?, ?, ?, ?)',
        [id, name, category || 'Other', total_stitches, num_colors || 1, thumb_emoji || '?']
      );

      const [rows] = await pool.query('SELECT * FROM designs WHERE id = ?', [id]);
      return res.status(201).json(designController._format(rows[0]));
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/designs/:id
   * Mirrors: Update(string id, [FromBody] Design updatedDesign)
   */
  async update(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT id FROM designs WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Design not found' });

      const name = req.body.name;
      const category = req.body.category;
      const total_stitches = req.body.total_stitches ?? req.body.totalStitches;
      const num_colors = req.body.num_colors ?? req.body.numColors;
      const thumb_emoji = req.body.thumb_emoji ?? req.body.thumbEmoji;

      await pool.query(
        'UPDATE designs SET name=?, category=?, total_stitches=?, num_colors=?, thumb_emoji=?, updated_at=NOW() WHERE id=?',
        [name, category, total_stitches, num_colors, thumb_emoji, req.params.id]
      );

      const [rows] = await pool.query('SELECT * FROM designs WHERE id = ?', [req.params.id]);
      return res.status(200).json(designController._format(rows[0]));
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/designs/:id
   * Mirrors: Delete(string id) — cascades to orders → invoices
   */
  async delete(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT id FROM designs WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Design not found' });

      // Cascade: delete invoices for related orders, then orders, then design
      const [orders] = await pool.query(
        'SELECT id FROM job_orders WHERE design_id = ?',
        [req.params.id]
      );

      for (const order of orders) {
        await pool.query('DELETE FROM invoices WHERE order_id = ?', [order.id]);
      }

      if (orders.length > 0) {
        await pool.query('DELETE FROM job_orders WHERE design_id = ?', [req.params.id]);
      }

      await pool.query('DELETE FROM designs WHERE id = ?', [req.params.id]);

      return res.status(200).json({ message: 'Design deleted successfully' });
    } catch (err) {
      next(err);
    }
  },
};

export default designController;
