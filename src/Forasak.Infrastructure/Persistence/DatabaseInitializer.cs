using System.Text.Json;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace Forasak.Infrastructure.Persistence;

public sealed class DatabaseInitializer(
    ForasakDbContext db,
    UserManager<ApplicationUser> users,
    RoleManager<IdentityRole<Guid>> roles,
    IConfiguration configuration,
    IHostEnvironment environment)
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        if (!db.Database.IsRelational())
        {
            throw new InvalidOperationException("The application requires a relational PostgreSQL database.");
        }
        // Avoid acquiring a migration lock on every cold start of an existing database.
        if ((await db.Database.GetPendingMigrationsAsync(cancellationToken)).Any())
        {
            await db.Database.MigrateAsync(cancellationToken);
        }
        await EnsureAdminAsync(cancellationToken);
        if (environment.IsDevelopment() && !await db.Categories.AnyAsync(cancellationToken))
        {
            db.Categories.AddRange(
                new Category { Key = "sessions", NameAr = "جلسات", NameEn = "Sessions", Color = "teal" },
                new Category { Key = "workshops", NameAr = "ورش عمل", NameEn = "Workshops", Color = "yellow" },
                new Category { Key = "courses", NameAr = "دورات", NameEn = "Courses", Color = "coral" },
                new Category { Key = "articles", NameAr = "مقالات", NameEn = "Articles", Color = "navy" },
                new Category { Key = "guides", NameAr = "أدلة", NameEn = "Guides", Color = "teal" });
            await db.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task ReconcileAdminPasswordAsync(CancellationToken cancellationToken = default)
    {
        if (!environment.IsDevelopment())
        {
            throw new InvalidOperationException("Admin password reconciliation is restricted to the Development environment.");
        }

        var email = configuration["Forasak:AdminEmail"] ?? configuration["AdminSeed:Email"];
        var password = configuration["Forasak:AdminPassword"] ?? configuration["AdminSeed:Password"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException("Forasak:AdminEmail and Forasak:AdminPassword are required for reconciliation.");
        }

        var user = await users.FindByEmailAsync(email);
        if (user is null)
        {
            throw new InvalidOperationException("The configured admin account does not exist. Start the application once to seed it, then retry reconciliation.");
        }

        var token = await users.GeneratePasswordResetTokenAsync(user);
        var result = await users.ResetPasswordAsync(user, token, password);
        if (!result.Succeeded)
        {
            throw new InvalidOperationException(string.Join("; ", result.Errors.Select(e => e.Description)));
        }

        await users.ResetAccessFailedCountAsync(user);
        user.LockoutEnd = null;
        await users.UpdateAsync(user);
    }

    public async Task ReplaceCatalogWithForasakExamplesAsync(CancellationToken cancellationToken = default)
    {
        if (!environment.IsDevelopment())
        {
            throw new InvalidOperationException("Replacing the catalog is restricted to the Development environment.");
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        db.ContentItems.RemoveRange(await db.ContentItems.ToListAsync(cancellationToken));
        db.TeamMembers.RemoveRange(await db.TeamMembers.ToListAsync(cancellationToken));
        db.NewsItems.RemoveRange(await db.NewsItems.ToListAsync(cancellationToken));
        db.StoryItems.RemoveRange(await db.StoryItems.ToListAsync(cancellationToken));
        db.Categories.RemoveRange(await db.Categories.ToListAsync(cancellationToken));
        db.MediaAssets.RemoveRange(await db.MediaAssets.ToListAsync(cancellationToken));
        db.Subscribers.RemoveRange(await db.Subscribers.ToListAsync(cancellationToken));
        db.FeedbackResponses.RemoveRange(await db.FeedbackResponses.ToListAsync(cancellationToken));
        db.Inquiries.RemoveRange(await db.Inquiries.ToListAsync(cancellationToken));
        db.AdminAuditEvents.RemoveRange(await db.AdminAuditEvents.ToListAsync(cancellationToken));

        var courses = new Category { Key = "courses", NameAr = "كورسات", NameEn = "Courses", Color = "navy" };
        var workshops = new Category { Key = "workshops", NameAr = "ورش عمل", NameEn = "Workshops", Color = "yellow" };
        var team = new TeamMember
        {
            Slug = "mariam-eid", NameAr = "مريم عيد", NameEn = "Mariam Eid",
            RoleAr = "الرئيس التنفيذي والمؤسسة", RoleEn = "CEO & Founder",
            SummaryAr = "تقود مريم عيد مؤسسة فرصك لبناء تجربة عملية تساعد الشباب على الوصول إلى فرص مناسبة.",
            SummaryEn = "Mariam Eid leads Forasak to build a practical experience that helps young people reach the right opportunities.",
            Status = PublishStatus.Published, PublishedAt = DateTimeOffset.UtcNow, DisplayOrder = 1
        };
        db.Categories.AddRange(courses, workshops);
        db.TeamMembers.Add(team);
        db.ContentItems.AddRange(
            Video("tasis-al-furas-intro", ContentType.Courses, "مقدمة كورس تأسيس الفرص", "Forasak Foundations Course — Introduction", "مقدمة عملية للدخول إلى كورس تأسيس الفرص.", "A practical introduction to the Forasak Foundations course.", "https://youtu.be/GcRSZx6WN2Q", courses.Id, 8),
            Video("tasis-al-furas-episode-1", ContentType.Courses, "الحلقة الأولى: عقلية الفرص", "Episode 1: The opportunity mindset", "الفرصة بتروح للي بيسأل ويقدم، مش لأكتر حد جاهز. الحلقة الأولى من كورس تأسيس الفرص مع فرصك: عقلية الفرص. نتكلم عن معنى الفرصة، أين تأتي، والحواجز الثلاثة: أنا مش مؤهل، معرفش أدور فين، والفرصة دي مش ليا. خطوتك اليوم: اكتب ٣ حاجات كنت هتجربها لو الحواجز دي ممنعتكش.", "The first episode explores what an opportunity is, where opportunities come from, and the three barriers that stop us from applying.", "https://youtu.be/dNeV3qroUls", courses.Id, 8),
            Video("tasis-al-furas-episode-2", ContentType.Courses, "الحلقة الثانية: هدفك من الفرص", "Episode 2: Your goal from opportunities", "الفرصة مش بتفيدك عشان هي كبيرة، بتفيدك عشان أنت داخل فيها وعارف بتاخد منها إيه. الحلقة الثانية تشرح الفرق بين الاهتمام والمهارة والقدرة، وكيف تحدد هدفك من الفرصة: دخل أو خبرة أو معارف، وتختار هدفك للـ٣–٦ شهور الجاية.", "The second episode explains the difference between interests, skills and abilities, then helps you define whether your goal is income, experience or connections.", "https://youtu.be/nLqvuLIqrT4", courses.Id, 7),
            Video("linkedin-from-zero", ContentType.Workshops, "ورشة لينكد إن من الصفر", "LinkedIn from zero workshop", "ورشة عملية لفهم لينكد إن وبناء حضور مهني من البداية.", "A practical workshop for understanding LinkedIn and building a professional presence from scratch.", "https://youtu.be/27oK6VIUU0k", workshops.Id, 12));
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }

    private static ContentItem Video(string slug, ContentType type, string titleAr, string titleEn, string summaryAr, string summaryEn, string url, Guid categoryId, int duration) => new()
    {
        Slug = slug, Type = type, TitleAr = titleAr, TitleEn = titleEn, SummaryAr = summaryAr, SummaryEn = summaryEn,
        BodyAr = summaryAr, BodyEn = summaryEn, ResourceUrl = url, CategoryId = categoryId, DurationMinutes = duration,
        OutcomesJson = "[]", Status = PublishStatus.Published, PublishedAt = DateTimeOffset.UtcNow
    };

    private async Task EnsureAdminAsync(CancellationToken cancellationToken)
    {
        var configuredEmail = configuration["Forasak:AdminEmail"] ?? configuration["AdminSeed:Email"];
        if (!string.IsNullOrWhiteSpace(configuredEmail))
        {
            var normalized = users.NormalizeEmail(configuredEmail);
            var ready = await (from account in db.Users.AsNoTracking()
                               join membership in db.UserRoles on account.Id equals membership.UserId
                               join role in db.Roles on membership.RoleId equals role.Id
                               where account.NormalizedEmail == normalized && role.NormalizedName == "ADMIN"
                               select account.Id).AnyAsync(cancellationToken);
            if (ready) { return; }
        }
        if (!await roles.RoleExistsAsync("Admin"))
        {
            var roleResult = await roles.CreateAsync(new IdentityRole<Guid>("Admin"));
            if (!roleResult.Succeeded)
            {
                throw new InvalidOperationException(string.Join("; ", roleResult.Errors.Select(e => e.Description)));
            }
        }
        var email = configuration["Forasak:AdminEmail"] ?? configuration["AdminSeed:Email"];
        var password = configuration["Forasak:AdminPassword"] ?? configuration["AdminSeed:Password"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            if (!environment.IsDevelopment())
            {
                throw new InvalidOperationException("Forasak:AdminEmail and Forasak:AdminPassword are required outside Development.");
            }
            return;
        }
        var user = await users.FindByEmailAsync(email);
        if (user is null)
        {
            user = new ApplicationUser { UserName = email, Email = email, EmailConfirmed = true };
            var result = await users.CreateAsync(user, password);
            if (!result.Succeeded)
            {
                throw new InvalidOperationException(string.Join("; ", result.Errors.Select(e => e.Description)));
            }
        }
        if (!await users.IsInRoleAsync(user, "Admin"))
        {
            var roleResult = await users.AddToRoleAsync(user, "Admin");
            if (!roleResult.Succeeded)
            {
                throw new InvalidOperationException(string.Join("; ", roleResult.Errors.Select(e => e.Description)));
            }
        }
    }
}
