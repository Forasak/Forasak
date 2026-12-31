using Forasak.Application.Catalogue;
using Microsoft.AspNetCore.Mvc;

namespace Forasak.Web.Controllers;

[ApiController, Route("api/v1")]
public sealed class PublicContentController(IPublicCatalogue catalogue) : ControllerBase
{
    [HttpGet("content")]
    public async Task<ActionResult<PageResponse<ContentResponse>>> Content([FromQuery] string? type, [FromQuery] string? q, [FromQuery] int page = 1, [FromQuery] int pageSize = 12, CancellationToken ct = default)
    {
        var request = CatalogueQuery.Create(type, q, page, pageSize);
        if (request is null)
        {
            return BadRequest(new ProblemDetails { Title = "Invalid page or search length.", Status = 400 });
        }
        return Ok(await catalogue.SearchAsync(request, ct));
    }

    [HttpGet("content/{slug}")]
    public async Task<ActionResult<ContentResponse>> ContentBySlug(string slug, CancellationToken ct)
        => (await catalogue.ContentBySlugAsync(slug, ct)) is { } item ? Ok(item) : NotFound();

    [HttpGet("team")]
    public async Task<ActionResult<IReadOnlyList<TeamResponse>>> Team(CancellationToken ct)
        => Ok(await catalogue.TeamAsync(ct));

    [HttpGet("team/{slug}")]
    public async Task<ActionResult<TeamResponse>> TeamBySlug(string slug, CancellationToken ct)
        => (await catalogue.TeamBySlugAsync(slug, ct)) is { } item ? Ok(item) : NotFound();

    [HttpGet("news")]
    public async Task<ActionResult<IReadOnlyList<NewsResponse>>> News(CancellationToken ct)
        => Ok(await catalogue.NewsAsync(ct));

    [HttpGet("news/{slug}")]
    public async Task<ActionResult<NewsResponse>> NewsBySlug(string slug, CancellationToken ct)
        => (await catalogue.NewsBySlugAsync(slug, ct)) is { } item ? Ok(item) : NotFound();

    [HttpGet("stories")]
    public async Task<ActionResult<IReadOnlyList<StoryResponse>>> Stories(CancellationToken ct)
        => Ok(await catalogue.StoriesAsync(ct));

    [HttpGet("stories/{slug}")]
    public async Task<ActionResult<StoryResponse>> StoriesBySlug(string slug, CancellationToken ct)
        => (await catalogue.StoriesBySlugAsync(slug, ct)) is { } item ? Ok(item) : NotFound();
}
