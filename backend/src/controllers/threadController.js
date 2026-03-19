import pool from '../config/db.js';

const _format = (t) => ({
  id: t.id,
  colorCode: t.color_code,
  colorName: t.color_name,
  brand: t.brand,
  conesInStock: t.cones_in_stock,
  minStock: t.min_stock,
  pricePerCone: t.price_per_cone,
  createdAt: t.created_at,
  updatedAt: t.updated_at,
});

const threadController = {
  async getAll(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM threads ORDER BY id');
      return res.status(200).json(rows.map(_format));
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM threads WHERE id = ?', [req.params.id]);
      if (!rows[0]) return res.status(404).json({ message: 'Thread not found' });
      return res.status(200).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const { id, brand } = req.body;
      const color_code = req.body.color_code ?? req.body.colorCode;
      const color_name = req.body.color_name ?? req.body.colorName;
      const cones_in_stock = req.body.cones_in_stock ?? req.body.conesInStock ?? 0;
      const min_stock = req.body.min_stock ?? req.body.minStock ?? 5;
      const price_per_cone = req.body.price_per_cone ?? req.body.pricePerCone ?? 0;

      await pool.query(
        'INSERT INTO threads (id, color_code, color_name, brand, cones_in_stock, min_stock, price_per_cone) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, color_code, color_name, brand || null, cones_in_stock, min_stock, price_per_cone]
      );

      const [rows] = await pool.query('SELECT * FROM threads WHERE id = ?', [id]);
      return res.status(201).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      if (req.body.id && req.body.id !== req.params.id) return res.status(400).json({ message: 'ID mismatch' });

      const { brand } = req.body;
      const color_code = req.body.color_code ?? req.body.colorCode;
      const color_name = req.body.color_name ?? req.body.colorName;
      const cones_in_stock = req.body.cones_in_stock ?? req.body.conesInStock;
      const min_stock = req.body.min_stock ?? req.body.minStock;
      const price_per_cone = req.body.price_per_cone ?? req.body.pricePerCone;

      await pool.query(
        'UPDATE threads SET color_code=?, color_name=?, brand=?, cones_in_stock=?, min_stock=?, price_per_cone=?, updated_at=NOW() WHERE id=?',
        [color_code, color_name, brand || null, cones_in_stock, min_stock, price_per_cone, req.params.id]
      );

      const [rows] = await pool.query('SELECT * FROM threads WHERE id = ?', [req.params.id]);
      return res.status(200).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async adjustStock(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT * FROM threads WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Thread not found' });

      const change = parseInt(req.body.change) || 0;
      await pool.query('UPDATE threads SET cones_in_stock = cones_in_stock + ?, updated_at=NOW() WHERE id=?', [change, req.params.id]);

      const [rows] = await pool.query('SELECT * FROM threads WHERE id = ?', [req.params.id]);
      return res.status(200).json(_format(rows[0]));
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT id FROM threads WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Thread not found' });

      await pool.query('DELETE FROM threads WHERE id = ?', [req.params.id]);
      return res.status(204).send();
    } catch (err) { next(err); }
  },
};

export default threadController;
