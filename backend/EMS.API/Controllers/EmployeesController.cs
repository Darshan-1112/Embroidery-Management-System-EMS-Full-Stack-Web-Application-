using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EMS.API.Data;
using EMS.API.Models;
using EMS.API.DTOs;

namespace EMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class EmployeesController : ControllerBase
{
    private readonly EmsDbContext _context;

    public EmployeesController(EmsDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var employees = await _context.Employees
                .OrderBy(e => e.Name)
                .ToListAsync();
            
            var result = employees.Select(e => new
            {
                id = e.Id,
                name = e.Name,
                email = e.Email,
                phone = e.Phone,
                role = e.Role,
                shift = e.Shift,
                status = e.Status,
                joinedAt = e.JoinedAt.ToString("yyyy-MM-dd"),
                createdAt = e.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss")
            }).ToList();
            
            return Ok(result);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error getting employees: {ex.Message}");
            return StatusCode(500, new { message = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetOne(int id)
    {
        var employee = await _context.Employees.FindAsync(id);
        if (employee == null)
            return NotFound();
        return Ok(employee);
    }

    [HttpGet("{id}/dashboard")]
    public async Task<IActionResult> GetEmployeeDashboard(int id)
    {
        try
        {
            var employee = await _context.Employees.FindAsync(id);
            
            if (employee == null)
                return NotFound(new { message = "Employee not found" });

            // Find machines where this employee has submitted logs recently (last 7 days)
            var recentMachineId = await _context.ProductionLogs
                .Where(p => p.EmployeeId == id && p.LogDate >= DateTime.Today.AddDays(-7))
                .OrderByDescending(p => p.LogDate)
                .Select(p => p.MachineId)
                .FirstOrDefaultAsync();

            Machine? assignedMachine = null;
            if (!string.IsNullOrEmpty(recentMachineId))
            {
                assignedMachine = await _context.Machines.FirstOrDefaultAsync(m => m.Id == recentMachineId);
            }

            // Get current job assignment for the machine
            JobOrder? currentJob = null;
            if (assignedMachine != null && !string.IsNullOrEmpty(assignedMachine.AssignedJob))
            {
                currentJob = await _context.JobOrders
                    .Include(j => j.Design)
                    .FirstOrDefaultAsync(j => j.Id == assignedMachine.AssignedJob);
            }

            // Get today's production logs for this employee
            var today = DateTime.Today;
            var todayLogs = await _context.ProductionLogs
                .Where(p => p.EmployeeId == id && p.LogDate.Date == today)
                .ToListAsync();

            var todayStitches = todayLogs.Sum(p => p.EndStitch - p.StartStitch);
            var logsSubmitted = todayLogs.Count;

            return Ok(new
            {
                employee = new
                {
                    employee.Id,
                    employee.Name,
                    employee.Role,
                    employee.Shift
                },
                machine = assignedMachine != null ? new
                {
                    assignedMachine.Id,
                    assignedMachine.Name,
                    assignedMachine.Brand,
                    assignedMachine.HeadCount,
                    assignedMachine.Status,
                    assignedMachine.Rpm
                } : null,
                currentJob = currentJob != null ? new
                {
                    currentJob.Id,
                    currentJob.ClientName,
                    Design = currentJob.Design?.Name,
                    currentJob.TargetQty,
                    currentJob.CompletedQty,
                    currentJob.Deadline,
                    Progress = currentJob.TargetQty > 0 ? (int)((currentJob.CompletedQty / (double)currentJob.TargetQty) * 100) : 0
                } : null,
                todayStitches,
                logsSubmitted,
                shift = employee.Shift
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Error loading dashboard", error = ex.Message, stack = ex.StackTrace });
        }
    }

    [HttpGet("{id}/logs")]
    public async Task<IActionResult> GetEmployeeLogs(int id)
    {
        var logs = await _context.ProductionLogs
            .Include(p => p.Machine)
            .Where(p => p.EmployeeId == id)
            .OrderByDescending(p => p.LogDate)
            .ThenByDescending(p => p.CreatedAt)
            .Take(50)
            .Select(p => new
            {
                p.Id,
                p.LogDate,
                MachineId = p.Machine != null ? p.Machine.Id : null,
                MachineName = p.Machine != null ? p.Machine.Name : "Unknown",
                p.Shift,
                p.StartStitch,
                p.EndStitch,
                StitchesDone = p.EndStitch - p.StartStitch,
                p.Notes,
                p.CreatedAt
            })
            .ToListAsync();

        return Ok(logs);
    }

    // Public registration endpoint - no authentication required
    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] Employee employee)
    {
        try
        {
            // Check if email already exists
            var emailExists = await _context.Employees.AnyAsync(e => e.Email == employee.Email);
            if (emailExists)
            {
                return BadRequest(new { message = "Email already registered" });
            }

            // Hash the password if provided in PasswordHash field
            if (!string.IsNullOrEmpty(employee.PasswordHash))
            {
                employee.PasswordHash = BCrypt.Net.BCrypt.HashPassword(employee.PasswordHash);
            }
            else
            {
                return BadRequest(new { message = "Password is required" });
            }
            
            // Force role to operator for self-registration
            employee.Role = "operator";
            employee.Status = "active";
            
            employee.CreatedAt = DateTime.Now;
            employee.UpdatedAt = DateTime.Now;
            employee.JoinedAt = DateTime.Today;
            
            _context.Employees.Add(employee);
            await _context.SaveChangesAsync();
            
            return Ok(new
            {
                id = employee.Id,
                name = employee.Name,
                email = employee.Email,
                phone = employee.Phone,
                role = employee.Role,
                shift = employee.Shift,
                status = employee.Status,
                joinedAt = employee.JoinedAt.ToString("yyyy-MM-dd"),
                message = "Registration successful"
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error registering employee: {ex.Message}");
            Console.WriteLine($"Inner: {ex.InnerException?.Message}");
            return StatusCode(500, new { message = "Registration failed", details = ex.InnerException?.Message });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Employee employee)
    {
        try
        {
            // Hash the password if provided in PasswordHash field
            if (!string.IsNullOrEmpty(employee.PasswordHash))
            {
                employee.PasswordHash = BCrypt.Net.BCrypt.HashPassword(employee.PasswordHash);
            }
            else
            {
                return BadRequest(new { message = "Password is required" });
            }
            
            // Normalize to lowercase for ENUM compatibility
            employee.Role = employee.Role.ToLower();
            employee.Status = employee.Status.ToLower();
            
            employee.CreatedAt = DateTime.Now;
            employee.UpdatedAt = DateTime.Now;
            employee.JoinedAt = DateTime.Today;
            
            _context.Employees.Add(employee);
            await _context.SaveChangesAsync();
            
            return Ok(new
            {
                id = employee.Id,
                name = employee.Name,
                email = employee.Email,
                phone = employee.Phone,
                role = employee.Role,
                shift = employee.Shift,
                status = employee.Status,
                joinedAt = employee.JoinedAt.ToString("yyyy-MM-dd")
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error creating employee: {ex.Message}");
            Console.WriteLine($"Inner: {ex.InnerException?.Message}");
            return StatusCode(500, new { message = ex.Message, details = ex.InnerException?.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] EmployeeUpdateDto dto)
    {
        try
        {
            Console.WriteLine($"📝 Updating employee {id}");
            Console.WriteLine($"   Name: {dto.Name}");
            Console.WriteLine($"   Email: {dto.Email}");
            Console.WriteLine($"   Role: {dto.Role}");
            Console.WriteLine($"   Shift: {dto.Shift}");
            Console.WriteLine($"   Status: {dto.Status}");
            
            var existing = await _context.Employees.FindAsync(id);
            if (existing == null)
            {
                Console.WriteLine($"❌ Employee {id} not found");
                return NotFound(new { message = "Employee not found" });
            }

            // Check if email is being changed and if it's already taken
            if (dto.Email != existing.Email)
            {
                var emailExists = await _context.Employees.AnyAsync(e => e.Email == dto.Email && e.Id != id);
                if (emailExists)
                {
                    Console.WriteLine($"❌ Email {dto.Email} already exists");
                    return BadRequest(new { message = "Email already exists" });
                }
            }

            // Update fields - normalize to lowercase for ENUM compatibility
            existing.Name = dto.Name;
            existing.Email = dto.Email;
            existing.Role = dto.Role.ToLower();
            existing.Shift = dto.Shift;
            existing.Status = dto.Status.ToLower();
            
            if (!string.IsNullOrEmpty(dto.Phone))
                existing.Phone = dto.Phone;
            
            existing.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();
            
            Console.WriteLine("✅ Employee updated successfully");
            
            return Ok(new
            {
                id = existing.Id,
                name = existing.Name,
                email = existing.Email,
                phone = existing.Phone,
                role = existing.Role,
                shift = existing.Shift,
                status = existing.Status,
                joinedAt = existing.JoinedAt.ToString("yyyy-MM-dd")
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Error updating employee: {ex.Message}");
            Console.WriteLine($"   Stack: {ex.StackTrace}");
            Console.WriteLine($"   Inner: {ex.InnerException?.Message}");
            return StatusCode(500, new { message = ex.Message, details = ex.InnerException?.Message });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            var employee = await _context.Employees.FindAsync(id);
            if (employee == null)
                return NotFound(new { message = "Employee not found" });

            // Check if employee has production logs
            var hasLogs = await _context.ProductionLogs.AnyAsync(p => p.EmployeeId == id);
            if (hasLogs)
            {
                return BadRequest(new { message = "Cannot delete employee with production logs. Deactivate instead." });
            }

            _context.Employees.Remove(employee);
            await _context.SaveChangesAsync();
            
            return Ok(new { message = "Employee deleted successfully" });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error deleting employee: {ex.Message}");
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
