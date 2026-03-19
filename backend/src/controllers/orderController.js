import pool from '../config/db.js';
import billingService from '../services/billingService.js';

/**
 * OrderController — mirrors OrdersController.cs
 * Route: /api/orders
 */
const orderController = {
  /**
   * GET /api/orders?page=1&q=&status=
   * Mirrors: GetOrders(page, q, status)
   */
  async getAll(req, res, next) {
    try {
      const { page = 1, q, status } = req.query;
      const perPage = 10;
      const offset = (parseInt(page) - 1) * perPage;

      let where = 'WHERE 1=1';
      const params = [];

      if (q) {
        where += ' AND (jo.client_name LIKE ? OR jo.id LIKE ?)';
        params.push(`%${q}%`, `%${q}%`);
      }
      if (status) {
        where += ' AND jo.status = ?';
        params.push(status);
      }

      const [[{ total }]] = await pool.query(
        `SELECT COUNT(*) AS total FROM job_orders jo ${where}`,
        params
      );

      const [orders] = await pool.query(
        `SELECT jo.*,
                d.id AS design_id_ref, d.name AS design_name,
                m.id AS machine_id_ref, m.name AS machine_name
         FROM job_orders jo
         LEFT JOIN designs d ON jo.design_id = d.id
         LEFT JOIN machines m ON jo.machine_id = m.id
         ${where}
         ORDER BY jo.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, perPage, offset]
      );

      const data = orders.map((o) => ({
        id: o.id,
        clientName: o.client_name,
        designId: o.design_id,
        machineId: o.machine_id,
        targetQty: o.target_qty,
        completedQty: o.completed_qty,
        ratePer1k: o.rate_per_1k,
        status: o.status,
        priority: o.priority,
        deadline: o.deadline instanceof Date ? o.deadline.toISOString().split('T')[0] : o.deadline,
        notes: o.notes,
        createdAt: o.created_at,
        design: o.design_id ? { id: o.design_id, name: o.design_name } : null,
        machine: o.machine_id ? { id: o.machine_id, name: o.machine_name } : null,
      }));

      return res.status(200).json({
        data,
        items: data,
        total,
        page: parseInt(page),
        perPage,
        totalPages: Math.ceil(total / perPage),
      });
    } catch (err) {
      console.error('GetOrders error:', err.message);
      next(err);
    }
  },

  /**
   * GET /api/orders/:id
   * Mirrors: GetOrder(string id)
   */
  async getOne(req, res, next) {
    try {
      const [rows] = await pool.query(
        `SELECT jo.*, d.name AS design_name, m.name AS machine_name
         FROM job_orders jo
         LEFT JOIN designs d ON jo.design_id = d.id
         LEFT JOIN machines m ON jo.machine_id = m.id
         WHERE jo.id = ?`,
        [req.params.id]
      );

      if (!rows[0]) return res.status(404).json({ message: 'Order not found' });
      const o = rows[0];
      return res.status(200).json({
        id: o.id,
        clientName: o.client_name,
        designId: o.design_id,
        machineId: o.machine_id,
        targetQty: o.target_qty,
        completedQty: o.completed_qty,
        ratePer1k: o.rate_per_1k,
        status: o.status,
        priority: o.priority,
        deadline: o.deadline instanceof Date ? o.deadline.toISOString().split('T')[0] : o.deadline,
        notes: o.notes,
        createdAt: o.created_at,
        design: o.design_id ? { id: o.design_id, name: o.design_name } : null,
        machine: o.machine_id ? { id: o.machine_id, name: o.machine_name } : null,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/orders
   * Mirrors: CreateOrder([FromBody] JobOrder order)
   */
  async create(req, res, next) {
    try {
      const client_name = req.body.client_name ?? req.body.clientName;
      const design_id = req.body.design_id ?? req.body.designId;
      const machine_id = req.body.machine_id ?? req.body.machineId;
      const target_qty = req.body.target_qty ?? req.body.targetQty;
      const completed_qty = req.body.completed_qty ?? req.body.completedQty ?? 0;
      const rate_per_1k = req.body.rate_per_1k ?? req.body.ratePer1k ?? 1;
      const { status = 'Pending', priority = 'Medium', deadline, notes } = req.body;

      if (machine_id) {
        const [m] = await pool.query('SELECT id FROM machines WHERE id = ?', [machine_id]);
        if (!m[0]) {
          return res.status(400).json({ message: `Machine '${machine_id}' does not exist` });
        }
      }

      const count = await billingService.getOrderCount();
      const id = billingService.generateOrderId(count);

      await pool.query(
        `INSERT INTO job_orders
           (id, client_name, design_id, machine_id, target_qty, completed_qty, rate_per_1k, status, priority, deadline, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, client_name, design_id, machine_id || null, target_qty, completed_qty, rate_per_1k, status, priority, deadline || null, notes || null]
      );

      // Update machine's assigned_job
      if (machine_id) {
        await pool.query(
          'UPDATE machines SET assigned_job=?, updated_at=NOW() WHERE id=?',
          [id, machine_id]
        );
      }

      const [rows] = await pool.query('SELECT * FROM job_orders WHERE id = ?', [id]);
      const o = rows[0];
      return res.status(201).json({
        id: o.id,
        clientName: o.client_name,
        designId: o.design_id,
        machineId: o.machine_id,
        targetQty: o.target_qty,
        completedQty: o.completed_qty,
        ratePer1k: o.rate_per_1k,
        status: o.status,
        priority: o.priority,
        deadline: o.deadline instanceof Date ? o.deadline.toISOString().split('T')[0] : o.deadline,
        notes: o.notes,
        createdAt: o.created_at,
      });
    } catch (err) {
      console.error('CreateOrder error:', err.message, err.stack);
      next(err);
    }
  },

  /**
   * PUT /api/orders/:id
   * Mirrors: UpdateOrder(string id, [FromBody] JobOrder order)
   */
  async update(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT * FROM job_orders WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Order not found' });

      const client_name = req.body.client_name ?? req.body.clientName;
      const design_id = req.body.design_id ?? req.body.designId;
      const machine_id = req.body.machine_id ?? req.body.machineId;
      const target_qty = req.body.target_qty ?? req.body.targetQty;
      const completed_qty = req.body.completed_qty ?? req.body.completedQty;
      const rate_per_1k = req.body.rate_per_1k ?? req.body.ratePer1k;
      const { status, priority, deadline, notes } = req.body;

      if (machine_id) {
        const [m] = await pool.query('SELECT id FROM machines WHERE id = ?', [machine_id]);
        if (!m[0]) {
          return res.status(400).json({ message: `Machine '${machine_id}' does not exist` });
        }
      }

      // Handle machine reassignment
      const oldMachineId = existing[0].machine_id;
      if (oldMachineId !== machine_id) {
        if (oldMachineId) {
          await pool.query(
            'UPDATE machines SET assigned_job=NULL, updated_at=NOW() WHERE id=? AND assigned_job=?',
            [oldMachineId, req.params.id]
          );
        }
        if (machine_id) {
          await pool.query(
            'UPDATE machines SET assigned_job=?, updated_at=NOW() WHERE id=?',
            [req.params.id, machine_id]
          );
        }
      }

      await pool.query(
        `UPDATE job_orders
         SET client_name=?, design_id=?, machine_id=?, target_qty=?, completed_qty=?,
             rate_per_1k=?, status=?, priority=?, deadline=?, notes=?, updated_at=NOW()
         WHERE id=?`,
        [client_name, design_id, machine_id || null, target_qty, completed_qty, rate_per_1k, status, priority, deadline || null, notes || null, req.params.id]
      );

      const [rows] = await pool.query('SELECT * FROM job_orders WHERE id = ?', [req.params.id]);
      const o = rows[0];
      return res.status(200).json({
        id: o.id,
        clientName: o.client_name,
        designId: o.design_id,
        machineId: o.machine_id,
        targetQty: o.target_qty,
        completedQty: o.completed_qty,
        ratePer1k: o.rate_per_1k,
        status: o.status,
        priority: o.priority,
        deadline: o.deadline instanceof Date ? o.deadline.toISOString().split('T')[0] : o.deadline,
        notes: o.notes,
        createdAt: o.created_at,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/orders/:id
   * Mirrors: DeleteOrder(string id)
   */
  async delete(req, res, next) {
    try {
      const [existing] = await pool.query('SELECT * FROM job_orders WHERE id = ?', [req.params.id]);
      if (!existing[0]) return res.status(404).json({ message: 'Order not found' });

      // Clear machine assignment
      if (existing[0].machine_id) {
        await pool.query(
          'UPDATE machines SET assigned_job=NULL, updated_at=NOW() WHERE id=? AND assigned_job=?',
          [existing[0].machine_id, req.params.id]
        );
      }

      // Delete related invoices first, then the order
      await pool.query('DELETE FROM invoices WHERE order_id = ?', [req.params.id]);
      await pool.query('DELETE FROM job_orders WHERE id = ?', [req.params.id]);

      return res.status(200).json({ message: 'Order and related invoices deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/orders/:id/invoice
   * Mirrors: GenerateInvoice(string id)
   */
  async generateInvoice(req, res, next) {
    try {
      const [orderRows] = await pool.query('SELECT * FROM job_orders WHERE id = ?', [req.params.id]);
      if (!orderRows[0]) return res.status(404).json({ message: 'Order not found' });
      const order = orderRows[0];

      const [designRows] = await pool.query('SELECT * FROM designs WHERE id = ?', [order.design_id]);
      if (!designRows[0]) {
        return res.status(400).json({ message: 'Design not found for this order' });
      }
      const design = designRows[0];

      // Amount = (total_stitches / 1000) * completed_qty * rate_per_1k
      const amount = billingService.calculateAmount(
        design.total_stitches,
        order.completed_qty,
        parseFloat(order.rate_per_1k)
      );

      const count = await billingService.getInvoiceCount();
      const invoiceId = billingService.generateInvoiceId(count);

      const today = new Date().toISOString().split('T')[0];
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      await pool.query(
        'INSERT INTO invoices (id, order_id, client_name, amount, status, issued_at, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [invoiceId, order.id, order.client_name, amount, 'Unpaid', today, dueDateStr]
      );

      return res.status(200).json({
        message: 'Invoice generated successfully',
        invoice: {
          id: invoiceId,
          orderId: order.id,
          clientName: order.client_name,
          amount,
          status: 'Unpaid',
          issuedAt: today,
          dueDate: dueDateStr,
        },
      });
    } catch (err) {
      console.error('GenerateInvoice error:', err.message);
      next(err);
    }
  },
};

export default orderController;
