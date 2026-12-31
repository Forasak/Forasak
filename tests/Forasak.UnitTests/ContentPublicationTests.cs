using Forasak.Application.Catalogue;
using Forasak.Infrastructure.Catalogue;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Controllers;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Nodes;

namespace Forasak.UnitTests;

public sealed class ContentPublicationTests
{
    [Fact]
    public async Task EditingPublishedContentStoresAnIsolatedDraftUntilPublish()
    {
        await using var db = NewDb();
        var item = new ContentItem
        {
            Slug = "live-session",
            Type = ContentType.Sessions,
            TitleAr = "جلسة حية",
            TitleEn = "Live session",
            SummaryAr = "ملخص حي",
            SummaryEn = "Live summary",
            BodyAr = "نص حي",
            BodyEn = "Live body",
            Status = PublishStatus.Published
        };
        db.ContentItems.Add(item);
        await db.SaveChangesAsync();

        var request = new ContentRequest
        {
            Slug = item.Slug,
            Type = item.Type,
            TitleAr = "جلسة مسودة",
            TitleEn = "Draft session",
            SummaryAr = "ملخص مسودة",
            SummaryEn = "Draft summary",
            BodyAr = "نص مسودة",
            BodyEn = "Draft body",
            Status = PublishStatus.Draft
        };

        var controller = new AdminController(db);
        var adminDetail = await controller.GetContent(item.Id, CancellationToken.None);
        var adminJson = Assert.IsType<JsonObject>(Assert.IsType<OkObjectResult>(adminDetail).Value);
        Assert.Equal("Live session", adminJson["titleEn"]?.GetValue<string>());

        var update = await controller.UpdateContent(item.Id, request, CancellationToken.None);
        Assert.IsType<NoContentResult>(update);

        var stored = await db.ContentItems.SingleAsync(x => x.Id == item.Id);
        Assert.Equal("Live session", stored.TitleEn);
        Assert.Equal(PublishStatus.Published, stored.Status);
        Assert.NotNull(stored.DraftJson);

        var publicResult = await new PublicContentController(new PublicCatalogue(db)).ContentBySlug(item.Slug, CancellationToken.None);
        var publicResponse = Assert.IsType<ContentResponse>(Assert.IsType<OkObjectResult>(publicResult.Result).Value);
        Assert.Equal("Live session", publicResponse.Title.En);

        var publish = await controller.PublishContent(item.Id, CancellationToken.None);
        Assert.IsType<NoContentResult>(publish);

        stored = await db.ContentItems.SingleAsync(x => x.Id == item.Id);
        Assert.Equal("Draft session", stored.TitleEn);
        Assert.Equal(PublishStatus.Published, stored.Status);
        Assert.Null(stored.DraftJson);
    }

    [Fact]
    public async Task UnpublishRemovesContentFromThePublicReadModel()
    {
        await using var db = NewDb();
        var item = new ContentItem
        {
            Slug = "unpublish-session",
            Type = ContentType.Sessions,
            TitleAr = "جلسة",
            TitleEn = "Session",
            SummaryAr = "ملخص",
            SummaryEn = "Summary",
            BodyAr = "نص",
            BodyEn = "Body",
            Status = PublishStatus.Published
        };
        db.ContentItems.Add(item);
        await db.SaveChangesAsync();

        var result = await new AdminController(db).UnpublishContent(item.Id, CancellationToken.None);
        Assert.IsType<NoContentResult>(result);

        var publicResult = await new PublicContentController(new PublicCatalogue(db)).ContentBySlug(item.Slug, CancellationToken.None);
        Assert.IsType<NotFoundResult>(publicResult.Result);
    }

    private static ForasakDbContext NewDb()
        => new(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
}
