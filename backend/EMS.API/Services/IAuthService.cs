using EMS.API.DTOs.Auth;
using EMS.API.Models;

namespace EMS.API.Services;

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(string email, string password);
    string GenerateJwtToken(Employee employee);
    string HashPassword(string password);
    bool VerifyPassword(string password, string hash);
}
