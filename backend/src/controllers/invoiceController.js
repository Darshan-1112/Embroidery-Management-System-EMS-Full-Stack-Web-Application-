import pool from '../config/db.js';
import pdfService from '../services/pdfService.js';

/**
 * InvoiceController — mirrors InvoicesController.cs
 * Route: /api/invoices
 */
const invoiceController = {
  /**
   * GET /api/invoices?page=1&status=
   * Mirrors: GetInvoices(page, status)
   */
  async getAll(req, res, next) {
    try {
      const { page = 1, status } = req.query;
      const perPage = 10;
      const offset = (parseInt(page) - 1) * perPage;

      let where = 'WHERE 1=1';
      const params = [];

      if (status && status.trim()) {
        where += ' AND status = ?';
        params.push(status.trim());
      }

      const [[{ total }]] = await pool.query(
        `SELECT COUNT(*) AS total FROM invoices ${where}`,
        params
      );

      if (total === 0) {
        return res.status(200).json({ data: [], total: 0, page: 1, perPage, totalPages: 0 });
      }

      const [rows] = await pool.query(
        `SELECT * FROM invoices ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [...params, perPage, offset]
      );

      const data = rows.map((inv) => ({
        id: inv.id,
        orderId: inv.order_id,
        clientName: inv.client_name,
        amount: inv.amount,
        status: inv.status || 'Unpaid',
        issuedAt: inv.issued_at instanceof Date ? inv.issued_at.toISOString().split('T')[0] : inv.issued_at,
        dueDate: inv.due_date instanceof Date ? inv.due_date.toISOString().split('T')[0] : inv.due_date,
        createdAt: inv.created_at instanceof Date
          ? inv.created_at.toISOString().replace('T', ' ').substring(0, 19)
          : inv.created_at,
      }));

      return res.status(200).json({
        data,
        total,
        page: parseInt(page),
        perPage,
        totalPages: Math.ceil(total / perPage),
      });
    } catch (err) {
      console.error('GetInvoices error:', err.message);
      next(err);
    }
  },

  /**
   * GET /api/invoices/:id
   * Mirrors: GetInvoice(string id)
   */
  async getOne(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
      if (!rows[0]) return res.status(404).json({ message: 'Invoice not found' });

      const inv = rows[0];
      return res.status(200).json({
        id: inv.id,
        orderId: inv.order_id,
        clientName: inv.client_name,
        amount: inv.amount,
        status: inv.status,
        issuedAt: inv.issued_at instanceof Date ? inv.issued_at.toISOString().split('T')[0] : inv.issued_at,
        dueDate: inv.due_date instanceof Date ? inv.due_date.toISOString().split('T')[0] : inv.due_date,
        createdAt: inv.created_at instanceof Date
          ? inv.created_at.toISOString().replace('T', ' ').substring(0, 19)
          : inv.created_at,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/invoices/:id/paid
   * Mirrors: MarkAsPaid(string id)
   */
  async markAsPaid(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
      if (!rows[0]) return res.status(404).json({ message: 'Invoice not found' });

      await pool.query("UPDATE invoices SET status='Paid' WHERE id=?", [req.params.id]);

      const [updated] = await pool.query('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
      return res.status(200).json(updated[0]);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/invoices/:id/pdf  (public — no auth)
   * Mirrors: DownloadPdf(string id)
   */
  async downloadPdf(req, res, next) {
    try {
      const [rows] = await pool.query('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
      if (!rows[0]) return res.status(404).json({ message: 'Invoice not found' });
      const invoice = rows[0];

      const [orderRows] = await pool.query('SELECT * FROM job_orders WHERE id = ?', [invoice.order_id]);
      const order = orderRows[0] || null;

      let design = null;
      if (order) {
        const [dRows] = await pool.query('SELECT * FROM designs WHERE id = ?', [order.design_id]);
        design = dRows[0] || null;
      }

      const pdfBuffer = await pdfService.generateInvoicePdf(invoice, order, design);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${invoice.id}.pdf"`);
      return res.send(pdfBuffer);
    } catch (err) {
      console.error('DownloadPdf error:', err.message);
      next(err);
    }
  },
};

export default invoiceController;
