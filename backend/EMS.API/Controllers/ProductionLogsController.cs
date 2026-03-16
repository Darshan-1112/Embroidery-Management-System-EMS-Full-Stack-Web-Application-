using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EMS.API.Data;
using EMS.API.Models;

namespace EMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductionLogsController : ControllerBase
{
    private readonly EmsDbContext _context;

    public ProductionLogsController(EmsDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] string? machineId = null, [FromQuery] string? shift = null)
    {
        var query = _context.ProductionLogs
            .Include(p => p.Machine)
            .Include(p => p.Employee)
            .AsQueryable();

        if (!string.IsNullOrEmpty(machineId))
        {
            query = query.Where(p => p.MachineId == machineId);
        }

        if (!string.IsNullOrEmpty(shift))
        {
            query = query.Where(p => p.Shift == shift);
        }

        var logs = await query
            .OrderByDescending(p => p.LogDate)
            .ThenByDescending(p => p.CreatedAt)
            .ToListAsync();

        var result = logs.Select(log => new
        {
            log.Id,
            log.MachineId,
            MachineName = log.Machine?.Name ?? "Unknown",
            log.EmployeeId,
            EmployeeName = log.Employee?.Name ?? "Unknown",
            log.Shift,
            log.LogDate,
            log.StartStitch,
            log.EndStitch,
            TotalStitches = log.EndStitch - log.StartStitch,
            log.Notes,
            log.CreatedAt
        });

        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetOne(int id)
    {
        var log = await _context.ProductionLogs
            .Include(p => p.Machine)
            .Include(p => p.Employee)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (log == null)
        {
            return NotFound(new { message = "Production log not found" });
        }

        var result = new
        {
            log.Id,
            log.MachineId,
            MachineName = log.Machine?.Name ?? "Unknown",
            log.EmployeeId,
            EmployeeName = log.Employee?.Name ?? "Unknown",
            log.Shift,
            log.LogDate,
            log.StartStitch,
            log.EndStitch,
            TotalStitches = log.EndStitch - log.StartStitch,
            log.Notes,
            log.CreatedAt
        };

        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ProductionLog log)
    {
        log.CreatedAt = DateTime.Now;

        _context.ProductionLogs.Add(log);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetOne), new { id = log.Id }, log);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] ProductionLog updatedLog)
    {
        var log = await _context.ProductionLogs.FindAsync(id);

        if (log == null)
        {
            return NotFound(new { message = "Production log not found" });
        }

        log.MachineId = updatedLog.MachineId;
        log.EmployeeId = updatedLog.EmployeeId;
        log.Shift = updatedLog.Shift;
        log.LogDate = updatedLog.LogDate;
        log.StartStitch = updatedLog.StartStitch;
        log.EndStitch = updatedLog.EndStitch;
        log.Notes = updatedLog.Notes;

        await _context.SaveChangesAsync();

        return Ok(log);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var log = await _context.ProductionLogs.FindAsync(id);

        if (log == null)
        {
            return NotFound(new { message = "Production log not found" });
        }

        _context.ProductionLogs.Remove(log);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Production log deleted successfully" });
    }
}
