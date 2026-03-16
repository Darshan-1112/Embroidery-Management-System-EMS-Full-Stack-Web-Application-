using Microsoft.EntityFrameworkCore;
using EMS.API.Data;
using EMS.API.Models;

namespace EMS.API.Services;

public class AnalyticsService : IAnalyticsService
{
    private readonly EmsDbContext _context;

    public AnalyticsService(EmsDbContext context)
    {
        _context = context;
    }

    public async Task<object> GetDashboardStatsAsync()
    {
        var totalOrders = await _context.JobOrders.CountAsync();
        var activeOrders = await _context.JobOrders
            .CountAsync(o => o.Status == "In Production" || o.Status == "Sampling" || o.Status == "Pending");
        var completedOrders = await _context.JobOrders
            .CountAsync(o => o.Status == "Completed");

        var totalMachines = await _context.Machines.CountAsync();
        var runningMachines = await _context.Machines
            .CountAsync(m => m.Status == "Running");

        var totalEmployees = await _context.Employees
            .CountAsync(e => e.Status == "active");

        var lowStockThreads = await _context.Threads
            .CountAsync(t => t.ConesInStock <= t.MinStock);

        var unpaidInvoices = await _context.Invoices
            .Where(i => i.Status == "Unpaid")
            .SumAsync(i => (decimal?)i.Amount) ?? 0;

        var totalRevenue = await _context.Invoices
            .Where(i => i.Status == "Paid")
            .SumAsync(i => (decimal?)i.Amount) ?? 0;

        return new
        {
            orders = new { total = totalOrders, active = activeOrders, completed = completedOrders },
            machines = new { total = totalMachines, running = runningMachines, idle = totalMachines - runningMachines },
            employees = totalEmployees,
            inventory = new { lowStock = lowStockThreads },
            revenue = new { total = totalRevenue, pending = unpaidInvoices }
        };
    }
}
