using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EMS.API.Data;
using EMS.API.Models;

namespace EMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ThreadsController : ControllerBase
{
    private readonly EmsDbContext _context;

    public ThreadsController(EmsDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var threads = await _context.Threads
            .OrderBy(t => t.Id)
            .ToListAsync();
        return Ok(threads);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetOne(string id)
    {
        var thread = await _context.Threads.FindAsync(id);
        if (thread == null)
            return NotFound();
        return Ok(thread);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Models.Thread thread)
    {
        _context.Threads.Add(thread);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetOne), new { id = thread.Id }, thread);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] Models.Thread thread)
    {
        if (id != thread.Id)
            return BadRequest();

        _context.Entry(thread).State = EntityState.Modified;
        await _context.SaveChangesAsync();
        return Ok(thread);
    }

    [HttpPost("{id}/adjust")]
    public async Task<IActionResult> AdjustStock(string id, [FromBody] StockAdjustment adjustment)
    {
        var thread = await _context.Threads.FindAsync(id);
        if (thread == null)
            return NotFound();

        thread.ConesInStock += adjustment.Change;
        await _context.SaveChangesAsync();
        return Ok(thread);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var thread = await _context.Threads.FindAsync(id);
        if (thread == null)
            return NotFound();

        _context.Threads.Remove(thread);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

public class StockAdjustment
{
    public int Change { get; set; }
}
