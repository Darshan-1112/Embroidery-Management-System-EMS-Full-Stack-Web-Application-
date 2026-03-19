import analyticsService from '../services/analyticsService.js';

/**
 * DashboardController — mirrors DashboardController.cs
 * Route: /api/dashboard
 */
const dashboardController = {
  /**
   * GET /api/dashboard/stats
   * Mirrors: GetStats()
   */
  async getStats(req, res, next) {
    try {
      const stats = await analyticsService.getDashboardStats();
      return res.status(200).json(stats);
    } catch (err) {
      next(err);
    }
  },
};

export default dashboardController;
