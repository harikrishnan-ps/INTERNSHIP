using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace InternshipPortal.Utils;

public class JwtHelper
{
    private readonly IConfiguration _configuration;

    public JwtHelper(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    /// <summary>Generates a signed JWT token for the given user.</summary>
    public string GenerateToken(int userId, string email, string role, string name)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));

        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, email),
            new Claim(JwtRegisteredClaimNames.Name, name),
            new Claim(ClaimTypes.Role, role),
            new Claim("userId", userId.ToString()),
            new Claim("role", role),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var expiryDays = int.TryParse(_configuration["Jwt:ExpiryDays"], out var d) ? d : 7;

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddDays(expiryDays),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    /// <summary>Extracts the user ID from the current HttpContext claims.</summary>
    public static int GetUserId(ClaimsPrincipal user)
    {
        var claim = user.FindFirst("userId") ?? user.FindFirst(JwtRegisteredClaimNames.Sub);
        return int.TryParse(claim?.Value, out var id) ? id : 0;
    }

    /// <summary>Extracts the role from the current HttpContext claims.</summary>
    public static string GetRole(ClaimsPrincipal user)
    {
        var claim = user.FindFirst(ClaimTypes.Role) ?? user.FindFirst("role");
        return claim?.Value ?? string.Empty;
    }
}
