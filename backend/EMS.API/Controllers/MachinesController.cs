using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EMS.API.Data;
using EMS.API.Models;

namespace EMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class MachinesController : ControllerBase
{
    private readonly EmsDbContext _context;

    public MachinesController(EmsDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var machines = await _context.Machines
            .OrderBy(m => m.Id)
            .ToListAsync();
        return Ok(machines);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetOne(string id)
    {
        var machine = await _context.Machines.FindAsync(id);
        if (machine == null)
            return NotFound();
        return Ok(machine);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Machine machine)
    {
        // Validate assigned job exists if provided
        if (!string.IsNullOrEmpty(machine.AssignedJob))
        {
            var jobExists = await _context.JobOrders.AnyAsync(j => j.Id == machine.AssignedJob);
            if (!jobExists)
            {
                return BadRequest(new { message = $"Job order '{machine.AssignedJob}' does not exist" });
            }
        }

        _context.Machines.Add(machine);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetOne), new { id = machine.Id }, machine);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] Machine machine)
    {
        if (id != machine.Id)
            return BadRequest();

        var existingMachine = await _context.Machines.FindAsync(id);
        if (existingMachine == null)
            return NotFound();

        // Validate assigned job exists if provided
        if (!string.IsNullOrEmpty(machine.AssignedJob))
        {
            var jobExists = await _context.JobOrders.AnyAsync(j => j.Id == machine.AssignedJob);
            if (!jobExists)
            {
                return BadRequest(new { message = $"Job order '{machine.AssignedJob}' does not exist" });
            }
        }

        existingMachine.Name = machine.Name;
        existingMachine.Brand = machine.Brand;
        existingMachine.HeadCount = machine.HeadCount;
        existingMachine.Status = machine.Status;
        existingMachine.AssignedJob = machine.AssignedJob;
        existingMachine.Rpm = machine.Rpm;
        existingMachine.StitchToday = machine.StitchToday;

        await _context.SaveChangesAsync();
        return Ok(existingMachine);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] StatusUpdate update)
    {
        var machine = await _context.Machines.FindAsync(id);
        if (machine == null)
            return NotFound();

        machine.Status = update.Status;
        await _context.SaveChangesAsync();
        return Ok(machine);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var machine = await _context.Machines.FindAsync(id);
        if (machine == null)
            return NotFound();

        // Check if machine is assigned to any job orders
        var hasAssignedOrders = await _context.JobOrders.AnyAsync(j => j.MachineId == id);
        if (hasAssignedOrders)
        {
            return BadRequest(new { message = "Cannot delete machine that is assigned to job orders. Please unassign the machine first." });
        }

        _context.Machines.Remove(machine);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

public class StatusUpdate
{
    public string Status { get; set; } = string.Empty;
}
