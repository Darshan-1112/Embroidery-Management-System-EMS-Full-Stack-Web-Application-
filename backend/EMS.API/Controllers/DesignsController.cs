using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EMS.API.Data;
using EMS.API.Models;

namespace EMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DesignsController : ControllerBase
{
    private readonly EmsDbContext _context;

    public DesignsController(EmsDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var designs = await _context.Designs
            .OrderByDescending(d => d.CreatedAt)
            .ToListAsync();

        return Ok(designs);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetOne(string id)
    {
        var design = await _context.Designs.FindAsync(id);

        if (design == null)
        {
            return NotFound(new { message = "Design not found" });
        }

        return Ok(design);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Design design)
    {
        if (await _context.Designs.AnyAsync(d => d.Id == design.Id))
        {
            return BadRequest(new { message = "Design ID already exists" });
        }

        design.CreatedAt = DateTime.Now;
        design.UpdatedAt = DateTime.Now;

        _context.Designs.Add(design);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetOne), new { id = design.Id }, design);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] Design updatedDesign)
    {
        var design = await _context.Designs.FindAsync(id);

        if (design == null)
        {
            return NotFound(new { message = "Design not found" });
        }

        design.Name = updatedDesign.Name;
        design.Category = updatedDesign.Category;
        design.TotalStitches = updatedDesign.TotalStitches;
        design.NumColors = updatedDesign.NumColors;
        design.ThumbEmoji = updatedDesign.ThumbEmoji;
        design.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();

        return Ok(design);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var design = await _context.Designs.FindAsync(id);

        if (design == null)
        {
            return NotFound(new { message = "Design not found" });
        }

        // Delete related job orders first (cascade delete)
        var relatedOrders = await _context.JobOrders
            .Where(o => o.DesignId == id)
            .ToListAsync();

        if (relatedOrders.Any())
        {
            // Delete invoices for these orders first
            foreach (var order in relatedOrders)
            {
                var relatedInvoices = await _context.Invoices
                    .Where(i => i.OrderId == order.Id)
                    .ToListAsync();
                
                if (relatedInvoices.Any())
                {
                    _context.Invoices.RemoveRange(relatedInvoices);
                }
            }

            // Now delete the orders
            _context.JobOrders.RemoveRange(relatedOrders);
        }

        // Finally delete the design
        _context.Designs.Remove(design);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Design deleted successfully" });
    }
}
