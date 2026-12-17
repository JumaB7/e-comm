using EcommWebApi.Contracts;
using EcommWebApi.Services;
using EcommWebApi.Controllers;
using EcommWebApi.Services.Orders;
using Microsoft.AspNetCore.Mvc;

namespace EcommWebApi.Tests;

public class OrderLookupTests
{
    [Fact]
    public async Task Lookup_returns_the_order_for_that_id()
    {
        var order = Sample("VS-1042");
        var controller = new OrdersController(new StubOrders(order));

        var result = await controller.Lookup("VS-1042");

        var found = Assert.IsType<OrderModel>(result.Value);
        Assert.Equal("VS-1042", found.Id);
        Assert.Equal("R 1 250", found.Total);
        Assert.Equal("Paid", found.Status);
        Assert.Contains("12 Veld Road, Kimberley", found.Address);
        Assert.Contains("Binoculars × 1", found.Lines);
    }

    [Fact]
    public async Task Lookup_returns_not_found_when_the_id_is_unknown()
    {
        var controller = new OrdersController(new StubOrders(null));

        var result = await controller.Lookup("VS-missing");

        Assert.IsType<NotFoundResult>(result.Result);
    }

    private static OrderModel Sample(string id) => new(
        id,
        "A. Hunter",
        "a@example.com",
        "0820000000",
        "12 Veld Road, Kimberley",
        "R 1 250",
        "Paid",
        "paid",
        "To pack",
        "Paid. Waiting to be packed.",
        "PF-1",
        "Paid",
        "",
        "Courier",
        ["Binoculars × 1"],
        "17 Dec 2026",
        "courier",
        "",
        "paid",
        "",
        "pack");

    private sealed class StubOrders(OrderModel? order) : IOrderService
    {
        public Task<OrderModel?> Receipt(string key) => Task.FromResult<OrderModel?>(null);

        public Task<ShopOutcome<CheckoutModel>> Create(CreateOrderRequest request, int? shopUserId) =>
            throw new NotSupportedException();

        public Task<List<OrderModel>> List() => Task.FromResult(new List<OrderModel>());

        public Task<List<OrderModel>> ListForUser(int shopUserId) => Task.FromResult(new List<OrderModel>());

        public Task<OrderModel?> Get(string number) =>
            Task.FromResult(order is not null && order.Id == number ? order : null);

        public Task<OrderModel?> GetForUser(string number, int shopUserId) => Task.FromResult<OrderModel?>(null);

        public Task<OrderModel?> Pack(string number) => Task.FromResult<OrderModel?>(null);

        public Task<ShopOutcome<OrderModel>> Ship(string number, string? tracking) =>
            throw new NotSupportedException();

        public Task<ShopOutcome<OrderModel>> Complete(string number) => throw new NotSupportedException();

        public Task<OrderSummaryModel> Summary() => throw new NotSupportedException();

        public Task<SalesModel> Sales() => throw new NotSupportedException();
    }
}
