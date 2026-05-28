using InternshipPortal.Data;
using InternshipPortal.DTOs.Internship;
using InternshipPortal.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace InternshipPortal.Services;

public interface IInternshipService
{
    Task<IEnumerable<InternshipResponseDto>> GetAllAsync();
    Task<InternshipResponseDto?> GetByIdAsync(int id);
    Task<(bool success, string message, InternshipResponseDto? data)> CreateAsync(CreateInternshipDto dto);
    Task<(bool success, string message)> UpdateAsync(int id, UpdateInternshipDto dto);
    Task<(bool success, string message)> DeleteAsync(int id);
    Task ExpireDeadlinedInternshipsAsync();
}

public class InternshipService : IInternshipService
{
    private readonly AppDbContext _db;
    private readonly ILogger<InternshipService> _logger;

    public InternshipService(AppDbContext db, ILogger<InternshipService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<IEnumerable<InternshipResponseDto>> GetAllAsync()
    {
        var internships = await _db.Internships
            .Include(i => i.Applications)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync();

        return internships.Select(MapToDto);
    }

    public async Task<InternshipResponseDto?> GetByIdAsync(int id)
    {
        var internship = await _db.Internships
            .Include(i => i.Applications)
            .FirstOrDefaultAsync(i => i.Id == id);

        return internship == null ? null : MapToDto(internship);
    }

    public async Task<(bool success, string message, InternshipResponseDto? data)> CreateAsync(CreateInternshipDto dto)
    {
        if (dto.Deadline <= DateTime.UtcNow)
            return (false, "Deadline must be a future date.", null);

        var internship = new Internship
        {
            Title           = dto.Title.Trim(),
            Description     = dto.Description.Trim(),
            RequiredSkills  = JsonSerializer.Serialize(dto.RequiredSkills),
            MinimumCgpa     = dto.MinimumCgpa,
            MaximumBacklogs = dto.MaximumBacklogs,
            Deadline        = dto.Deadline.ToUniversalTime(),
            Openings        = dto.Openings,
            Status          = InternshipStatus.Active,
            CreatedAt       = DateTime.UtcNow
        };

        _db.Internships.Add(internship);
        await _db.SaveChangesAsync();

        _logger.LogInformation("Internship created: {Title} (ID: {Id})", internship.Title, internship.Id);
        return (true, "Internship created successfully.", MapToDto(internship));
    }

    public async Task<(bool success, string message)> UpdateAsync(int id, UpdateInternshipDto dto)
    {
        var internship = await _db.Internships.FindAsync(id);
        if (internship == null) return (false, "Internship not found.");

        if (dto.Title is not null)       internship.Title = dto.Title.Trim();
        if (dto.Description is not null) internship.Description = dto.Description.Trim();
        if (dto.RequiredSkills is not null) internship.RequiredSkills = JsonSerializer.Serialize(dto.RequiredSkills);
        if (dto.MinimumCgpa.HasValue)    internship.MinimumCgpa = dto.MinimumCgpa.Value;
        if (dto.MaximumBacklogs.HasValue) internship.MaximumBacklogs = dto.MaximumBacklogs.Value;
        if (dto.Openings.HasValue)       internship.Openings = dto.Openings.Value;
        if (dto.Deadline.HasValue)
        {
            if (dto.Deadline.Value <= DateTime.UtcNow)
                return (false, "Deadline must be a future date.");
            internship.Deadline = dto.Deadline.Value.ToUniversalTime();
            // Re-activate if it was expired and new deadline is in future
            internship.Status = InternshipStatus.Active;
        }

        await _db.SaveChangesAsync();
        return (true, "Internship updated successfully.");
    }

    public async Task<(bool success, string message)> DeleteAsync(int id)
    {
        var internship = await _db.Internships.FindAsync(id);
        if (internship == null) return (false, "Internship not found.");

        _db.Internships.Remove(internship);
        await _db.SaveChangesAsync();
        return (true, "Internship deleted successfully.");
    }

    public async Task ExpireDeadlinedInternshipsAsync()
    {
        var expired = await _db.Internships
            .Where(i => i.Status == InternshipStatus.Active && i.Deadline < DateTime.UtcNow)
            .ToListAsync();

        if (expired.Count == 0) return;

        foreach (var i in expired)
            i.Status = InternshipStatus.Expired;

        await _db.SaveChangesAsync();
        _logger.LogInformation("Expired {Count} internships past their deadline.", expired.Count);
    }

    // ─── Mapping ──────────────────────────────────────────────────────────────
    private static InternshipResponseDto MapToDto(Internship i)
    {
        var skills = new List<string>();
        try { skills = JsonSerializer.Deserialize<List<string>>(i.RequiredSkills) ?? []; } catch { }

        return new InternshipResponseDto
        {
            Id               = i.Id,
            Title            = i.Title,
            Description      = i.Description,
            RequiredSkills   = skills,
            MinimumCgpa      = i.MinimumCgpa,
            MaximumBacklogs  = i.MaximumBacklogs,
            Deadline         = i.Deadline,
            Openings         = i.Openings,
            Status           = i.Status.ToString(),
            CreatedAt        = i.CreatedAt,
            ApplicationCount = i.Applications?.Count ?? 0
        };
    }
}
