using EcommWebApi.Services.Share;

namespace EcommWebApi.Tests;

public class SharePageHtmlTests
{
    private const string Index = """
        <!doctype html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <title>Veld Supply</title>
        </head>
        <body></body>
        </html>
        """;

    [Fact]
    public void Product_page_uses_the_product_name_and_short_description()
    {
        var page = SharePageHtml.Resolve(
            "/product/VS-OPT-1042",
            null,
            sku => sku == "VS-OPT-1042"
                ? new ShareProduct("Leupold VX-3HD", "A compact hunting scope.")
                : null);

        var html = SharePageHtml.Apply(Index, page, "https://shop.example/product/VS-OPT-1042");

        Assert.Equal("Leupold VX-3HD | Veld Supply", page.Title);
        Assert.Contains("<title>Leupold VX-3HD | Veld Supply</title>", html);
        Assert.Contains("name=\"description\" content=\"A compact hunting scope.\"", html);
        Assert.Contains("property=\"og:title\" content=\"Leupold VX-3HD | Veld Supply\"", html);
        Assert.Contains("property=\"og:description\" content=\"A compact hunting scope.\"", html);
    }

    [Fact]
    public void Switching_products_changes_the_title()
    {
        var first = SharePageHtml.Resolve("/product/VS-OPT-1", null, sku => new ShareProduct(sku, "One"));
        var second = SharePageHtml.Resolve("/product/VS-KNF-2", null, sku => new ShareProduct("Hunter knife", "Two"));

        Assert.Equal("VS-OPT-1 | Veld Supply", first.Title);
        Assert.Equal("Hunter knife | Veld Supply", second.Title);
    }

    [Fact]
    public void Category_page_uses_the_category_name()
    {
        var page = SharePageHtml.Resolve("/shop", "Optics", _ => null);

        Assert.Equal("Optics | Veld Supply", page.Title);
        Assert.Null(page.Description);
    }

    [Fact]
    public void Other_pages_stay_on_the_shop_name()
    {
        var page = SharePageHtml.Resolve("/", null, _ => null);

        Assert.Equal("Veld Supply", page.Title);
        Assert.Null(page.Description);
    }

    [Fact]
    public void Names_are_escaped_so_a_quote_cannot_break_the_page()
    {
        var page = SharePageHtml.Resolve(
            "/product/VS-1",
            null,
            _ => new ShareProduct("Scope \"HD\"", "Glass & brass"));

        var html = SharePageHtml.Apply(Index, page, "https://shop.example/product/VS-1");

        Assert.Contains("Scope &quot;HD&quot; | Veld Supply", html);
        Assert.Contains("Glass &amp; brass", html);
        Assert.DoesNotContain("content=\"Scope \"HD\"", html);
    }
}
