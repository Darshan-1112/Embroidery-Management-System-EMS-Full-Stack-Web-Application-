namespace EMS.API.Services;

public interface IAnalyticsService
{
    Task<object> GetDashboardStatsAsync();
}
