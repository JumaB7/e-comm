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
}
