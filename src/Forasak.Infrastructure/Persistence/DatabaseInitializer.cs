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
        // Relational environments must use the reviewed EF Core migration history.
        // The in-memory provider remains available only for isolated development/tests.
        if (db.Database.IsRelational())
        {
            await db.Database.MigrateAsync(cancellationToken);
        }
        else
        {
            await db.Database.EnsureCreatedAsync(cancellationToken);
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

    private async Task EnsureAdminAsync(CancellationToken cancellationToken)
    {
        if (!await roles.RoleExistsAsync("Admin"))
        {
            await roles.CreateAsync(new IdentityRole<Guid>("Admin"));
        }
        var email = configuration["Forasak:AdminEmail"] ?? configuration["AdminSeed:Email"];
        var password = configuration["Forasak:AdminPassword"] ?? configuration["AdminSeed:Password"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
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
            await users.AddToRoleAsync(user, "Admin");
        }
    }
}
