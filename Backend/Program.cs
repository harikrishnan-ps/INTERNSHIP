using System.Text;
using InternshipPortal.Data;
using InternshipPortal.Data.Seeders;
using InternshipPortal.Middleware;
using InternshipPortal.Services;
using InternshipPortal.Utils;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// ═══════════════════════════════════════════════════════════════════
// 1. DATABASE — Entity Framework Core + Pomelo MySQL
// ═══════════════════════════════════════════════════════════════════
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(
        connectionString,
        ServerVersion.AutoDetect(connectionString),
        mysqlOptions => mysqlOptions.EnableRetryOnFailure(
            maxRetryCount: 5,
            maxRetryDelay: TimeSpan.FromSeconds(10),
            errorNumbersToAdd: null)));

// ═══════════════════════════════════════════════════════════════════
// 2. AUTHENTICATION — JWT Bearer
// ═══════════════════════════════════════════════════════════════════
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("JWT Key is not configured in appsettings.json");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme    = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer           = true,
        ValidateAudience         = true,
        ValidateLifetime         = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer              = builder.Configuration["Jwt:Issuer"],
        ValidAudience            = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        ClockSkew                = TimeSpan.Zero // No tolerance for token expiry
    };

    options.Events = new JwtBearerEvents
    {
        OnChallenge = context =>
        {
            context.HandleResponse();
            context.Response.StatusCode  = 401;
            context.Response.ContentType = "application/json";
            return context.Response.WriteAsync(
                """{"success":false,"message":"Unauthorized. Please provide a valid token."}""");
        },
        OnForbidden = context =>
        {
            context.Response.StatusCode  = 403;
            context.Response.ContentType = "application/json";
            return context.Response.WriteAsync(
                """{"success":false,"message":"Forbidden. You do not have permission to access this resource."}""");
        }
    };
});

builder.Services.AddAuthorization();

// ═══════════════════════════════════════════════════════════════════
// 3. CORS — Allow Angular frontend
// ═══════════════════════════════════════════════════════════════════
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:4200"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularCors", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ═══════════════════════════════════════════════════════════════════
// 4. CONTROLLERS & JSON
// ═══════════════════════════════════════════════════════════════════
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy =
            System.Text.Json.JsonNamingPolicy.CamelCase;
        // Serialize enums as strings (e.g. "Active" not 0)
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter());
    });

// ═══════════════════════════════════════════════════════════════════
// 5. SWAGGER / OPENAPI
// ═══════════════════════════════════════════════════════════════════
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title       = "Internship Portal API",
        Version     = "v1",
        Description = "REST API for the Internship Management Portal — C# .NET 8",
        Contact     = new OpenApiContact
        {
            Name  = "Internship Portal Team",
            Email = "admin@internshipportal.com"
        }
    });

    // JWT Security Definition
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type        = SecuritySchemeType.Http,
        Scheme      = "bearer",
        BearerFormat = "JWT",
        Description = "Enter your JWT token. Example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id   = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });

    // Include XML documentation comments
    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
        c.IncludeXmlComments(xmlPath);
});

// ═══════════════════════════════════════════════════════════════════
// 6. DEPENDENCY INJECTION — Services
// ═══════════════════════════════════════════════════════════════════
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IStudentService, StudentService>();
builder.Services.AddScoped<IInternshipService, InternshipService>();
builder.Services.AddScoped<IApplicationService, ApplicationService>();
builder.Services.AddScoped<IMaterialService, MaterialService>();
builder.Services.AddScoped<IFeedbackService, FeedbackService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IFileUploadService, FileUploadService>();

// Utilities
builder.Services.AddScoped<JwtHelper>();

// Background Service — auto-expire internships
builder.Services.AddHostedService<InternshipExpiryService>();

// ═══════════════════════════════════════════════════════════════════
// 7. HTTP CLIENT + HEALTH CHECKS
// ═══════════════════════════════════════════════════════════════════
builder.Services.AddHttpContextAccessor();
builder.Services.AddHealthChecks();

// ═══════════════════════════════════════════════════════════════════
// BUILD APP
// ═══════════════════════════════════════════════════════════════════
var app = builder.Build();

// ═══════════════════════════════════════════════════════════════════
// 8. MIGRATE DATABASE + SEED
// ═══════════════════════════════════════════════════════════════════
using (var scope = app.Services.CreateScope())
{
    var db     = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

    try
    {
        logger.LogInformation("Applying database migrations...");
        await db.Database.MigrateAsync();
        logger.LogInformation("✅ Migrations applied.");

        await AdminSeeder.SeedAsync(db, config, logger);
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "❌ Database migration/seeding failed: {Message}", ex.Message);
        throw;
    }
}

// ═══════════════════════════════════════════════════════════════════
// 9. MIDDLEWARE PIPELINE
// ═══════════════════════════════════════════════════════════════════

// Ensure upload directories exist
var uploadDirs = new[]
{
    builder.Configuration["FileUpload:ResumesPath"]   ?? "uploads/resumes",
    builder.Configuration["FileUpload:DocumentsPath"] ?? "uploads/documents",
    builder.Configuration["FileUpload:MaterialsPath"] ?? "uploads/materials"
};
foreach (var dir in uploadDirs)
    Directory.CreateDirectory(dir);

// Global exception handler (must be first)
app.UseMiddleware<ExceptionHandlingMiddleware>();

// Swagger UI (always enabled — restrict in production via environment check if needed)
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Internship Portal API v1");
    c.RoutePrefix = "swagger";
    c.DocumentTitle = "Internship Portal API";
});

// Serve uploaded files as static content
app.UseStaticFiles();

// Health check endpoint
app.MapHealthChecks("/health");

// CORS — must be before Auth middleware
app.UseCors("AngularCors");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Logger.LogInformation("""

  ╔══════════════════════════════════════════════════╗
  ║      🎓 INTERNSHIP PORTAL API STARTED           ║
  ║      Swagger: http://localhost:5000/swagger     ║
  ║      Health:  http://localhost:5000/health      ║
  ╚══════════════════════════════════════════════════╝

""");

await app.RunAsync();
