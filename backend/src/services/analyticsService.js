import pool from '../config/db.js';

/**
 * AnalyticsService — mirrors AnalyticsService.cs
 * Provides aggregated dashboard statistics.
 */
const analyticsService = {
  /**
   * Returns dashboard stats: orders, machines, employees, inventory, revenue.
   * Mirrors: GetDashboardStatsAsync()
   */
  async getDashboardStats() {
    const [[{ totalOrders }]] = await pool.query(
      'SELECT COUNT(*) AS totalOrders FROM job_orders'
    );
    const [[{ activeOrders }]] = await pool.query(
      "SELECT COUNT(*) AS activeOrders FROM job_orders WHERE status IN ('In Production','Sampling','Pending')"
    );
    const [[{ completedOrders }]] = await pool.query(
      "SELECT COUNT(*) AS completedOrders FROM job_orders WHERE status = 'Completed'"
    );

    const [[{ totalMachines }]] = await pool.query(
      'SELECT COUNT(*) AS totalMachines FROM machines'
    );
    const [[{ runningMachines }]] = await pool.query(
      "SELECT COUNT(*) AS runningMachines FROM machines WHERE status = 'Running'"
    );

    const [[{ totalEmployees }]] = await pool.query(
      "SELECT COUNT(*) AS totalEmployees FROM employees WHERE status = 'active'"
    );

    const [[{ lowStock }]] = await pool.query(
      'SELECT COUNT(*) AS lowStock FROM threads WHERE cones_in_stock <= min_stock'
    );

    const [[{ pending }]] = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS pending FROM invoices WHERE status = 'Unpaid'"
    );
    const [[{ totalRevenue }]] = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS totalRevenue FROM invoices WHERE status = 'Paid'"
    );

    return {
      orders: {
        total: totalOrders,
        active: activeOrders,
        completed: completedOrders,
      },
      machines: {
        total: totalMachines,
        running: runningMachines,
        idle: totalMachines - runningMachines,
      },
      employees: totalEmployees,
      inventory: { lowStock },
      revenue: {
        total: parseFloat(totalRevenue),
        pending: parseFloat(pending),
      },
    };
  },
};

export default analyticsService;
