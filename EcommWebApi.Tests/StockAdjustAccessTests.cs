using System.Reflection;
using EcommWebApi.Controllers;
using Microsoft.AspNetCore.Authorization;

namespace EcommWebApi.Tests;

public class StockAdjustAccessTests
{
    [Fact]
    public void AdjustStock_does_not_require_staff_sign_in()
    {
        var method = typeof(AdminController).GetMethod(nameof(AdminController.AdjustStock));
        Assert.NotNull(method);
        Assert.NotNull(method!.GetCustomAttribute<AllowAnonymousAttribute>());
    }

    [Fact]
    public void Other_admin_actions_still_require_staff_sign_in()
    {
        Assert.NotNull(typeof(AdminController).GetCustomAttribute<AuthorizeAttribute>());
        foreach (var name in new[]
        {
            nameof(AdminController.Orders),
            nameof(AdminController.Sales),
            nameof(AdminController.AddProduct),
        })
        {
            var method = typeof(AdminController).GetMethod(name);
            Assert.NotNull(method);
            Assert.Null(method!.GetCustomAttribute<AllowAnonymousAttribute>());
        }
    }
}
