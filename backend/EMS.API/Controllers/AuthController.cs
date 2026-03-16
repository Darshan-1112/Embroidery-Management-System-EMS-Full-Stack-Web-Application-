using Microsoft.AspNetCore.Mvc;
using EMS.API.DTOs.Auth;
using EMS.API.Services;

namespace EMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var response = await _authService.LoginAsync(request.Email, request.Password);

        if (response == null)
            return Unauthorized(new { message = "Invalid email or password" });

        return Ok(response);
    }

    [HttpPost("hash-password")]
    public IActionResult HashPassword([FromBody] string password)
    {
        var hash = _authService.HashPassword(password);
        return Ok(new { password, hash });
    }
}
