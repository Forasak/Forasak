using Forasak.Application.Catalogue;
using Forasak.Application.Reporting;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Catalogue;
using Forasak.Web.Controllers;
using Microsoft.AspNetCore.Authorization;

namespace Forasak.UnitTests;

public sealed class ArchitectureTests
{
    [Fact]
    public void DependenciesPointInwards()
    {
        foreach (var layer in new[] { typeof(ContentItem).Assembly, typeof(IPublicCatalogue).Assembly })
        {
            foreach (var reference in layer.GetReferencedAssemblies())
            {
                var name = reference.Name!;
                Assert.False(name.StartsWith("Microsoft.AspNetCore", StringComparison.Ordinal) ||
                    name.StartsWith("Microsoft.EntityFrameworkCore", StringComparison.Ordinal) ||
                    name.StartsWith("Npgsql", StringComparison.Ordinal), name);
                if (name.StartsWith("Forasak.", StringComparison.Ordinal))
                {
                    Assert.Equal(typeof(IPublicCatalogue).Assembly, layer);
                    Assert.Equal("Forasak.Domain", name);
                }
            }
        }
        Assert.DoesNotContain(typeof(PublicCatalogue).Assembly.GetReferencedAssemblies(), x => x.Name == "Forasak.Web");
    }

    [Fact]
    public void ReadControllersUseApplicationPortsAndAdminPolicy()
    {
        var catalogue = Assert.Single(typeof(PublicContentController).GetConstructors());
        Assert.Equal(typeof(IPublicCatalogue), Assert.Single(catalogue.GetParameters()).ParameterType);
        var reports = Assert.Single(typeof(AdminReportsController).GetConstructors());
        Assert.Equal(typeof(IAdminReports), reports.GetParameters()[0].ParameterType);
        var policy = Assert.Single(typeof(AdminReportsController).GetCustomAttributes(typeof(AuthorizeAttribute), true));
        Assert.Equal("Admin", ((AuthorizeAttribute)policy).Roles);
        Assert.Equal(1, (int)PublishStatus.Published);
    }

    [Fact]
    public void CataloguePreservesV1BoundsAndUnknownTypeFallback()
    {
        Assert.Null(CatalogueQuery.Create(null, null, 10001, 1));
        Assert.Null(CatalogueQuery.Create(null, new string('x', 201), 1, 1));
        var query = Assert.IsType<CatalogueQuery>(CatalogueQuery.Create("unknown", "  ", -1, 51));
        Assert.Null(query.Search);
        Assert.Null(query.Type);
        Assert.Equal(0, query.Offset);
        Assert.Equal(50, query.PageSize);
        var mixed = Assert.IsType<CatalogueQuery>(CatalogueQuery.Create("CoUrSes", "  درس ", 3, 0));
        Assert.Equal(2, mixed.Offset);
        Assert.Equal(ContentType.Courses, mixed.Type);
        Assert.Equal("  درس ", mixed.Search);
    }
}
