using InternshipPortal.Services;

namespace InternshipPortal.Services;

/// <summary>
/// Background service that runs every hour and automatically marks
/// internships as Expired when their deadline has passed.
/// </summary>
public class InternshipExpiryService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<InternshipExpiryService> _logger;
    private readonly TimeSpan _interval = TimeSpan.FromHours(1);

    public InternshipExpiryService(
        IServiceScopeFactory scopeFactory,
        ILogger<InternshipExpiryService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("⏰ Internship Expiry Service started.");

        // Run once at startup so stale internships are immediately marked
        await RunExpiryAsync();

        using var timer = new PeriodicTimer(_interval);
        while (!stoppingToken.IsCancellationRequested && await timer.WaitForNextTickAsync(stoppingToken))
        {
            await RunExpiryAsync();
        }

        _logger.LogInformation("Internship Expiry Service stopped.");
    }

    private async Task RunExpiryAsync()
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            var service = scope.ServiceProvider.GetRequiredService<IInternshipService>();
            await service.ExpireDeadlinedInternshipsAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in InternshipExpiryService: {Message}", ex.Message);
        }
    }
}
