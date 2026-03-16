using Microsoft.EntityFrameworkCore;
using EMS.API.Models;

namespace EMS.API.Data;

public class EmsDbContext : DbContext
{
    public EmsDbContext(DbContextOptions<EmsDbContext> options) : base(options) { }

    public DbSet<Employee> Employees { get; set; }
    public DbSet<Machine> Machines { get; set; }
    public DbSet<Design> Designs { get; set; }
    public DbSet<JobOrder> JobOrders { get; set; }
    public DbSet<Models.Thread> Threads { get; set; }
    public DbSet<Invoice> Invoices { get; set; }
    public DbSet<ProductionLog> ProductionLogs { get; set; }
    public DbSet<ThreadTransaction> ThreadTransactions { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Employee-Machine many-to-many relationship
        modelBuilder.Entity<Employee>()
            .HasMany(e => e.Machines)
            .WithMany(m => m.Employees)
            .UsingEntity(j => j.ToTable("employee_machines"));

        // Configure decimal precision
        modelBuilder.Entity<JobOrder>()
            .Property(j => j.RatePer1k)
            .HasPrecision(10, 4);

        modelBuilder.Entity<Models.Thread>()
            .Property(t => t.PricePerCone)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Invoice>()
            .Property(i => i.Amount)
            .HasPrecision(14, 2);

        // Table names (lowercase for MySQL convention)
        modelBuilder.Entity<Employee>().ToTable("employees");
        modelBuilder.Entity<Machine>().ToTable("machines");
        modelBuilder.Entity<Design>().ToTable("designs");
        modelBuilder.Entity<JobOrder>().ToTable("job_orders");
        modelBuilder.Entity<Models.Thread>().ToTable("threads");
        modelBuilder.Entity<Invoice>().ToTable("invoices");
        modelBuilder.Entity<ProductionLog>().ToTable("production_logs");
        modelBuilder.Entity<ThreadTransaction>().ToTable("thread_transactions");
    }
}
