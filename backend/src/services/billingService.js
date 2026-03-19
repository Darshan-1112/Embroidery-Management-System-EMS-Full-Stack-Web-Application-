import pool from '../config/db.js';

/**
 * BillingService — mirrors BillingService.cs
 * Handles amount calculation and ID generation.
 */
const billingService = {
  /**
   * Calculates invoice amount.
   * Formula: (totalStitches / 1000) * ratePer1000 * completedQty
   * Mirrors: CalculateAmount(long totalStitches, int completedQty, decimal ratePer1000)
   */
  calculateAmount(totalStitches, completedQty, ratePer1000) {
    return (totalStitches / 1000) * ratePer1000 * completedQty;
  },

  /**
   * Generates a new invoice ID in format INV-0001.
   * Mirrors: GenerateInvoiceId(int currentCount)
   */
  generateInvoiceId(currentCount) {
    return `INV-${String(currentCount + 1).padStart(4, '0')}`;
  },

  /**
   * Generates a new order ID in format JOB-0001.
   * Mirrors: GenerateOrderId(int currentCount)
   */
  generateOrderId(currentCount) {
    return `JOB-${String(currentCount + 1).padStart(4, '0')}`;
  },

  /**
   * Gets the current invoice count from DB.
   */
  async getInvoiceCount() {
    const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM invoices');
    return count;
  },

  /**
   * Gets the current order count from DB.
   */
  async getOrderCount() {
    const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM job_orders');
    return count;
  },
};

export default billingService;
