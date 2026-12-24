using Forasak.Infrastructure.Identity;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace Forasak.Web.Controllers;

[ApiController, Route("api/v1/auth")]
public sealed class AuthController(SignInManager<ApplicationUser> signInManager, UserManager<ApplicationUser> users, IAntiforgery antiforgery) : ControllerBase
{
    [AllowAnonymous, HttpGet("csrf")]
    public IActionResult Csrf() => Ok(new { token = antiforgery.GetAndStoreTokens(HttpContext).RequestToken });

    [AllowAnonymous, HttpPost("login"), ValidateAntiForgeryToken, Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("sign-in")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await users.FindByEmailAsync(request.Email.Trim());
        if (user is null || !await users.IsInRoleAsync(user, "Admin"))
        {
            return Unauthorized(new ProblemDetails { Title = "Invalid administrator credentials.", Status = 401 });
        }
        var result = await signInManager.PasswordSignInAsync(user, request.Password, isPersistent: false, lockoutOnFailure: true);
        if (result.IsLockedOut)
        {
            return StatusCode(423, new ProblemDetails { Title = "Administrator account temporarily locked.", Status = 423 });
        }
        return result.Succeeded ? Ok(new { authenticated = true }) : Unauthorized(new ProblemDetails { Title = "Invalid administrator credentials.", Status = 401 });
    }

    [Authorize(Roles = "Admin"), HttpPost("logout"), ValidateAntiForgeryToken]
    public async Task<IActionResult> Logout()
    {
        await signInManager.SignOutAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin"), HttpGet("me")]
    public IActionResult Me() => Ok(new { authenticated = true, role = "Admin" });
}
