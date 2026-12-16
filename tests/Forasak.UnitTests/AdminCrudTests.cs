using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Controllers;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Forasak.UnitTests;

public sealed class AdminCrudTests
{
    [Fact]
    public async Task TeamImageUrlIsAcceptedAndStoredAfterClipboardNormalization()
    {
        await using var db = NewDb();
        var controller = new AdminController(db);
        var result = await controller.CreateTeam(new TeamRequest
        {
            Slug = "member-with-image",
            NameAr = "عضو",
            NameEn = "Member",
            RoleAr = "دور",
            RoleEn = "Role",
            SummaryAr = "نبذة",
            SummaryEn = "Summary",
            BodyAr = "سيرة",
            BodyEn = "Biography",
            Image = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcExample123\r\n&usqp=CAU"
        }, CancellationToken.None);

        var created = Assert.IsType<CreatedResult>(result);
        var id = Assert.IsType<Guid>(created.Value!.GetType().GetProperty("Id")!.GetValue(created.Value));
        var stored = await db.TeamMembers.SingleAsync(x => x.Id == id);
        Assert.Equal("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcExample123&usqp=CAU", stored.ImageUrl);
    }

    [Fact]
    public async Task TeamWithoutExplicitSlugGetsAnAvailableSlugWhenTheNameAlreadyExists()
    {
        await using var db = NewDb();
        var controller = new AdminController(db);
        var request = new TeamRequest
        {
            NameAr = "عضو الفريق",
            NameEn = "Team member",
            RoleAr = "دور",
            RoleEn = "Role"
        };

        var first = Assert.IsType<CreatedResult>(await controller.CreateTeam(request, CancellationToken.None));
        var second = Assert.IsType<CreatedResult>(await controller.CreateTeam(request, CancellationToken.None));
        var firstId = Assert.IsType<Guid>(first.Value!.GetType().GetProperty("Id")!.GetValue(first.Value));
        var secondId = Assert.IsType<Guid>(second.Value!.GetType().GetProperty("Id")!.GetValue(second.Value));
        var slugs = await db.TeamMembers.Where(x => x.Id == firstId || x.Id == secondId).Select(x => x.Slug).ToListAsync();

        Assert.Contains("team-member", slugs);
        Assert.Contains("team-member-2", slugs);
    }

    [Fact]
    public async Task CategoryCanBeDeletedWhenItIsNotInUseAndIsProtectedWhenInUse()
    {
        await using var db = NewDb();
        var controller = new AdminController(db);
        var category = new Category { Key = "guides", NameAr = "أدلة", NameEn = "Guides" };
        db.Categories.Add(category);
        await db.SaveChangesAsync();

        var deleted = await controller.DeleteCategory(category.Id, CancellationToken.None);
        Assert.IsType<NoContentResult>(deleted);
        Assert.False(await db.Categories.AnyAsync(x => x.Id == category.Id));

        var used = new Category { Key = "sessions", NameAr = "جلسات", NameEn = "Sessions" };
        db.Categories.Add(used);
        db.ContentItems.Add(new ContentItem { Slug = "session", CategoryId = used.Id, Type = ContentType.Sessions });
        await db.SaveChangesAsync();

        var blocked = await controller.DeleteCategory(used.Id, CancellationToken.None);
        Assert.IsType<ConflictObjectResult>(blocked);
        Assert.True(await db.Categories.AnyAsync(x => x.Id == used.Id));
    }

    private static ForasakDbContext NewDb()
        => new(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
}
