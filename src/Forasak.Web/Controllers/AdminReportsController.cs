using Forasak.Application.Reporting;
using Forasak.Infrastructure.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Forasak.Web.Controllers;

[ApiController, Authorize(Roles = "Admin"), Route("api/v1/admin")]
public sealed class AdminReportsController(IAdminReports reports, IEmailSender? emailSender = null) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> Summary(CancellationToken ct) => Ok(await reports.SummaryAsync(ct));

    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard(CancellationToken ct)
    {
        var data = await reports.DashboardAsync(ct);
        return Ok(new
        {
            data.Summary, data.Content, data.ByType, data.Published, data.Archived,
            data.Activity, data.OpenInquiries, data.PendingWelcome, emailConfigured = emailSender?.IsConfigured == true
        });
    }

    [HttpGet("activity")]
    public async Task<IActionResult> Activity([FromQuery] int take = 10, CancellationToken ct = default)
        => Ok(await reports.ActivityAsync(take, ct));
}
