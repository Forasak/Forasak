using Forasak.Domain.Entities;
using Forasak.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Infrastructure.Persistence;

public sealed class ForasakDbContext(DbContextOptions<ForasakDbContext> options)
    : IdentityDbContext<ApplicationUser, Microsoft.AspNetCore.Identity.IdentityRole<Guid>, Guid>(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<ContentItem> ContentItems => Set<ContentItem>();
    public DbSet<TeamMember> TeamMembers => Set<TeamMember>();
    public DbSet<NewsItem> NewsItems => Set<NewsItem>();
    public DbSet<StoryItem> StoryItems => Set<StoryItem>();
    public DbSet<MediaAsset> MediaAssets => Set<MediaAsset>();
    public DbSet<Subscriber> Subscribers => Set<Subscriber>();
    public DbSet<FeedbackResponse> FeedbackResponses => Set<FeedbackResponse>();
    public DbSet<Inquiry> Inquiries => Set<Inquiry>();
    public DbSet<SiteConfigurationVersion> SiteConfigurationVersions => Set<SiteConfigurationVersion>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.HasDefaultSchema("forasak");
        builder.Entity<Category>().HasIndex(x => x.Key).IsUnique();
        builder.Entity<ContentItem>().HasIndex(x => new { x.Status, x.Type, x.UpdatedAt });
        builder.Entity<ContentItem>().HasIndex(x => x.Slug).IsUnique();
        builder.Entity<TeamMember>().HasIndex(x => x.Slug).IsUnique();
        builder.Entity<NewsItem>().HasIndex(x => x.Slug).IsUnique();
        builder.Entity<StoryItem>().HasIndex(x => x.Slug).IsUnique();
        builder.Entity<Subscriber>().HasIndex(x => x.Email).IsUnique();
        builder.Entity<Inquiry>().HasIndex(x => new { x.Status, x.CreatedAt });
        builder.Entity<FeedbackResponse>().HasIndex(x => x.CreatedAt);
        builder.Entity<SiteConfigurationVersion>().HasIndex(x => new { x.Revision, x.State }).IsUnique();
        builder.Entity<ContentItem>().Property(x => x.Type).HasConversion<string>();
        builder.Entity<PublishableEntity>().UseTpcMappingStrategy();
    }
}
