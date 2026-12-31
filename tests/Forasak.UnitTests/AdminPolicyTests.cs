using System.Reflection;
using Forasak.Web.Controllers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Routing;

namespace Forasak.UnitTests;

public sealed class AdminPolicyTests
{
    [Fact]
    public void EveryAdminRouteRequiresAdminAndMutationsRequireAntiforgery()
    {
        var protectedRoutes = 0;
        foreach (var type in typeof(AdminController).Assembly.GetTypes().Where(t => typeof(ControllerBase).IsAssignableFrom(t)))
        {
            foreach (var prefix in type.GetCustomAttributes<RouteAttribute>().Select(x => x.Template).DefaultIfEmpty(""))
            {
                foreach (var action in type.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly))
                {
                    foreach (var verb in action.GetCustomAttributes<HttpMethodAttribute>())
                    {
                        var template = verb.Template ?? "";
                        var route = template.StartsWith('/') || template.StartsWith("~/", StringComparison.Ordinal)
                            ? template : prefix + "/" + template;
                        if (!route.TrimStart('~', '/').StartsWith("api/v1/admin/", StringComparison.OrdinalIgnoreCase))
                        {
                            continue;
                        }
                        protectedRoutes++;
                        var rules = type.GetCustomAttributes<AuthorizeAttribute>().Concat(action.GetCustomAttributes<AuthorizeAttribute>());
                        Assert.Contains(rules, rule => rule.Roles == "Admin");
                        Assert.False(type.IsDefined(typeof(AllowAnonymousAttribute)) || action.IsDefined(typeof(AllowAnonymousAttribute)), route);
                        if (verb.HttpMethods.Any(method => method is not ("GET" or "HEAD" or "OPTIONS")))
                        {
                            Assert.True(action.IsDefined(typeof(ValidateAntiForgeryTokenAttribute)), route);
                            Assert.False(action.IsDefined(typeof(IgnoreAntiforgeryTokenAttribute)), route);
                        }
                    }
                }
            }
        }
        Assert.True(protectedRoutes >= 30);
    }
}
