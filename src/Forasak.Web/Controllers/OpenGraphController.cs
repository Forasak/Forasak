using Forasak.Web.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Forasak.Web.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/v1/og")]
[Route("og")]
public sealed class OpenGraphController(OpenGraphImageService cards) : ControllerBase
{
    [HttpGet("team/{slug}.png")]
    public async Task<IActionResult> Team(string slug, CancellationToken cancellationToken)
        => await Card(() => cards.CreateTeamCardAsync(slug, cancellationToken));

    [HttpGet("story/{slug}.png")]
    public async Task<IActionResult> Story(string slug, CancellationToken cancellationToken)
        => await Card(() => cards.CreateStoryCardAsync(slug, cancellationToken));

    private async Task<IActionResult> Card(Func<Task<byte[]?>> create)
    {
        var content = await create();
        if (content is null)
        {
            return NotFound();
        }
        Response.Headers.CacheControl = "public,max-age=300,stale-while-revalidate=3600";
        return File(content, "image/png");
    }
}
