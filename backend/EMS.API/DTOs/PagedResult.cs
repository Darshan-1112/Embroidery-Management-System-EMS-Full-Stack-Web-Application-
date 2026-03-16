namespace EMS.API.DTOs;

public class PagedResult<T>
{
    public List<T> Data { get; set; } = new();
    public List<T> Items { get; set; } = new();  // Add for frontend compatibility
    public int Total { get; set; }
    public int Page { get; set; }
    public int PerPage { get; set; }
    public int TotalPages { get; set; }
}
