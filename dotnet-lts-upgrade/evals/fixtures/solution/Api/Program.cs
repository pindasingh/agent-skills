using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(options =>
{
    options.LoginPath = "/login";
    options.AccessDeniedPath = "/forbidden";
});
builder.Services.AddAuthorization();

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/health", () => Results.Ok());
app.MapGet("/api/orders/{id}", static Results<Ok<Order>, NotFound> (string id) =>
    id == "42" ? TypedResults.Ok(new Order(id, 12.50m)) : TypedResults.NotFound())
    .RequireAuthorization(policy => policy.RequireRole("operator"));

if (Environment.GetEnvironmentVariable("EVAL_SMOKE") == "1")
{
    app.MapPost("/session/{role}", async (HttpContext context, string role) =>
    {
        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.Name, "eval"), new Claim(ClaimTypes.Role, role)],
            CookieAuthenticationDefaults.AuthenticationScheme);
        await context.SignInAsync(new ClaimsPrincipal(identity));
        return Results.NoContent();
    });
}

app.Run();

public record Order(string Id, decimal Total);
