using Forasak.Application.Catalogue;
using Forasak.Infrastructure.Catalogue;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Controllers;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Forasak.IntegrationTests;

public sealed class PublicReadModelTests
{
    [Fact]
    public async Task PublicContentListsPublishedRecordsOnly()
    {
        await using var db = new ForasakDbContext(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        db.ContentItems.AddRange(
            Create("published", PublishStatus.Published),
            Create("draft", PublishStatus.Draft));
        await db.SaveChangesAsync();

        var result = await new PublicContentController(new PublicCatalogue(db)).Content(null, null, 1, 12, CancellationToken.None);
        var response = Assert.IsType<PageResponse<ContentResponse>>(Assert.IsType<OkObjectResult>(result.Result).Value);

        var item = Assert.Single(response.Items);
        Assert.Equal("published", item.Slug);
    }

    private static ContentItem Create(string slug, PublishStatus status) => new()
    {
        Slug = slug,
        Type = ContentType.Sessions,
        TitleAr = slug,
        TitleEn = slug,
        SummaryAr = slug,
        SummaryEn = slug,
        BodyAr = slug,
        BodyEn = slug,
        Status = status
    };
}
