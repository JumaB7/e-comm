using System.Net;
using System.Text.RegularExpressions;
using EcommWebApi.Data;
using Microsoft.EntityFrameworkCore;

namespace EcommWebApi.Services.Share;

public sealed record ShareProduct(string Name, string Blurb);

public sealed record SharePage(string Title, string? Description);

public static partial class SharePageHtml
{
    public const string ShopName = "Veld Supply";

    private static readonly string[] Categories = ["Optics", "Apparel", "Knives", "Camp", "Packs"];

    public static SharePage Resolve(string path, string? category, Func<string, ShareProduct?> find)
    {
        var sku = ProductSku(path);
        if (sku is not null)
        {
            var product = find(sku);
            if (product is not null && !string.IsNullOrWhiteSpace(product.Name))
            {
                var blurb = string.IsNullOrWhiteSpace(product.Blurb) ? null : product.Blurb.Trim();
                return new SharePage(WithShop(product.Name), blurb);
            }

            return new SharePage(ShopName, null);
        }

        var categoryName = CategoryName(path, category);
        return categoryName is null
            ? new SharePage(ShopName, null)
            : new SharePage(WithShop(categoryName), null);
    }

    public static async Task<SharePage> FromDatabase(
        ShopDbContext db,
        string path,
        string? category,
        CancellationToken cancellationToken)
    {
        var sku = ProductSku(path);
        ShareProduct? product = null;
        if (sku is not null)
        {
            var row = await db.Products.AsNoTracking()
                .Where(item => item.Sku == sku)
                .Select(item => new { item.Name, item.Blurb })
                .FirstOrDefaultAsync(cancellationToken);
            if (row is not null)
            {
                product = new ShareProduct(row.Name, row.Blurb);
            }
        }

        return Resolve(path, category, requested => requested == sku ? product : null);
    }

    public static string Apply(string html, SharePage page, string? pageUrl)
    {
        html = ReplaceTitle(html, page.Title);
        html = UpsertMeta(html, "name", "description", page.Description);
        html = UpsertMeta(html, "property", "og:title", page.Title);
        html = UpsertMeta(html, "property", "og:description", page.Description);
        html = UpsertMeta(html, "property", "og:url", string.IsNullOrWhiteSpace(pageUrl) ? null : pageUrl);
        return html;
    }

    public static string WithShop(string name)
    {
        var trimmed = Clean(name);
        return string.IsNullOrEmpty(trimmed) ? ShopName : $"{trimmed} | {ShopName}";
    }

    private static string? ProductSku(string path)
    {
        var segments = Segments(path);
        if (segments.Length == 2 && segments[0].Equals("product", StringComparison.OrdinalIgnoreCase))
        {
            return Uri.UnescapeDataString(segments[1]);
        }

        return null;
    }

    private static string? CategoryName(string path, string? category)
    {
        var segments = Segments(path);
        if (segments.Length != 1 || !segments[0].Equals("shop", StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        var trimmed = Clean(category);
        if (string.IsNullOrEmpty(trimmed))
        {
            return null;
        }

        var known = Categories.FirstOrDefault(item => item.Equals(trimmed, StringComparison.OrdinalIgnoreCase));
        return known ?? trimmed;
    }

    private static string[] Segments(string path) =>
        path.Split('/', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    private static string Clean(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return "";
        }

        var trimmed = value.Trim();
        if (trimmed.Length > 120)
        {
            trimmed = trimmed[..120].Trim();
        }

        return new string(trimmed.Where(ch => !char.IsControl(ch)).ToArray());
    }

    private static string ReplaceTitle(string html, string title)
    {
        var encoded = WebUtility.HtmlEncode(title);
        var replacement = $"<title>{encoded}</title>";
        if (TitlePattern().IsMatch(html))
        {
            return TitlePattern().Replace(html, replacement, 1);
        }

        return html.Replace("</head>", $"{replacement}</head>", StringComparison.OrdinalIgnoreCase);
    }

    private static string UpsertMeta(string html, string attribute, string key, string? value)
    {
        var pattern = MetaPattern(attribute, key);
        if (string.IsNullOrWhiteSpace(value))
        {
            return pattern.Replace(html, "");
        }

        var tag = $"""<meta {attribute}="{key}" content="{WebUtility.HtmlEncode(value)}">""";
        if (pattern.IsMatch(html))
        {
            return pattern.Replace(html, tag, 1);
        }

        return html.Replace("</head>", $"{tag}</head>", StringComparison.OrdinalIgnoreCase);
    }

    private static Regex MetaPattern(string attribute, string key) =>
        new(
            $"""<meta\s+(?:{attribute}\s*=\s*["']{Regex.Escape(key)}["']\s+content\s*=\s*["'][^"']*["']|content\s*=\s*["'][^"']*["']\s+{attribute}\s*=\s*["']{Regex.Escape(key)}["'])\s*/?>""",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

    [GeneratedRegex("""<title\b[^>]*>.*?</title>""", RegexOptions.IgnoreCase | RegexOptions.Singleline | RegexOptions.CultureInvariant)]
    private static partial Regex TitlePattern();
}
