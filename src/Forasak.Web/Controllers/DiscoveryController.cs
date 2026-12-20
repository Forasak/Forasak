using Forasak.Web.Services;
using System.Xml.Linq;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Web.Controllers;

[ApiController]
[AllowAnonymous]
[Route("")]
public sealed class DiscoveryController(ForasakDbContext db, IConfiguration configuration) : ControllerBase
{
    [HttpGet("robots.txt")]
    public ContentResult Robots()
    {
        var baseUrl = PublicBaseUrl();
        return Content($"User-agent: *\nDisallow: /admin\nDisallow: /api/admin/\nDisallow: /api/v1/admin/\nDisallow: /api/v1/auth/\nSitemap: {baseUrl}/sitemap.xml\n", "text/plain");
    }

    [HttpGet("sitemap.xml")]
    public async Task<ContentResult> Sitemap(CancellationToken cancellationToken)
    {
        var baseUrl = PublicBaseUrl();
        var urls = PublicPages.Paths.ToList();
        urls.AddRange(await db.TeamMembers.AsNoTracking().Where(x => x.Status == PublishStatus.Published).Select(x => "/team/" + x.Slug).ToListAsync(cancellationToken));
        urls.AddRange(await db.ContentItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published).Select(x => "/content/" + x.Slug).ToListAsync(cancellationToken));
        urls.AddRange(await db.NewsItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published).Select(x => "/news/" + x.Slug).ToListAsync(cancellationToken));
        urls.AddRange(await db.StoryItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published).Select(x => "/stories/" + x.Slug).ToListAsync(cancellationToken));

        var ns = XNamespace.Get("http://www.sitemaps.org/schemas/sitemap/0.9");
        var document = new XDocument(
            new XDeclaration("1.0", "utf-8", "yes"),
            new XElement(ns + "urlset",
                urls.Distinct(StringComparer.Ordinal).SelectMany(path => new[] { path, path + "?lang=en" }).Select(path => new XElement(
                    ns + "url",
                    new XElement(ns + "loc", baseUrl + path)))));
        return Content(document.ToString(SaveOptions.DisableFormatting), "application/xml");
    }

    private string PublicBaseUrl()
        => PublicPages.Origin(Request, configuration);
}
