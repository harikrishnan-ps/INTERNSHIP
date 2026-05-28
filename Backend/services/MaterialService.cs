using InternshipPortal.Data;
using InternshipPortal.DTOs.Material;
using InternshipPortal.Models;
using Microsoft.EntityFrameworkCore;

namespace InternshipPortal.Services;

public interface IMaterialService
{
    Task<IEnumerable<MaterialResponseDto>> GetAllAsync();
    Task<MaterialResponseDto?> GetByIdAsync(int id);
    Task<(bool success, string message, MaterialResponseDto? data)> CreateFileAsync(
        CreateMaterialDto dto, string filePath, int adminId);
    Task<(bool success, string message, MaterialResponseDto? data)> CreateLinkAsync(
        CreateMaterialLinkDto dto, int adminId);
    Task<(bool success, string message)> DeleteAsync(int id);
    Task<(bool success, string message, string? filePath)> GetFilePathAsync(int id);
}

public class MaterialService : IMaterialService
{
    private readonly AppDbContext _db;

    public MaterialService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IEnumerable<MaterialResponseDto>> GetAllAsync()
    {
        var materials = await _db.StudyMaterials
            .Include(m => m.UploadedByAdmin)
            .OrderByDescending(m => m.UploadedAt)
            .ToListAsync();

        return materials.Select(MapToDto);
    }

    public async Task<MaterialResponseDto?> GetByIdAsync(int id)
    {
        var material = await _db.StudyMaterials
            .Include(m => m.UploadedByAdmin)
            .FirstOrDefaultAsync(m => m.Id == id);

        return material == null ? null : MapToDto(material);
    }

    public async Task<(bool success, string message, MaterialResponseDto? data)> CreateFileAsync(
        CreateMaterialDto dto, string filePath, int adminId)
    {
        var material = new StudyMaterial
        {
            Title       = dto.Title.Trim(),
            Description = dto.Description?.Trim(),
            FilePath    = filePath,
            UploadedBy  = adminId,
            UploadedAt  = DateTime.UtcNow
        };

        _db.StudyMaterials.Add(material);
        await _db.SaveChangesAsync();

        await _db.Entry(material).Reference(m => m.UploadedByAdmin).LoadAsync();
        return (true, "Study material uploaded successfully.", MapToDto(material));
    }

    public async Task<(bool success, string message, MaterialResponseDto? data)> CreateLinkAsync(
        CreateMaterialLinkDto dto, int adminId)
    {
        var material = new StudyMaterial
        {
            Title       = dto.Title.Trim(),
            Description = dto.Description?.Trim(),
            LinkUrl     = dto.LinkUrl.Trim(),
            UploadedBy  = adminId,
            UploadedAt  = DateTime.UtcNow
        };

        _db.StudyMaterials.Add(material);
        await _db.SaveChangesAsync();

        await _db.Entry(material).Reference(m => m.UploadedByAdmin).LoadAsync();
        return (true, "External resource link added successfully.", MapToDto(material));
    }

    public async Task<(bool success, string message)> DeleteAsync(int id)
    {
        var material = await _db.StudyMaterials.FindAsync(id);
        if (material == null) return (false, "Study material not found.");

        _db.StudyMaterials.Remove(material);
        await _db.SaveChangesAsync();

        return (true, "Study material deleted successfully.");
    }

    public async Task<(bool success, string message, string? filePath)> GetFilePathAsync(int id)
    {
        var material = await _db.StudyMaterials.FindAsync(id);
        if (material == null) return (false, "Study material not found.", null);
        if (string.IsNullOrEmpty(material.FilePath)) return (false, "This resource has no downloadable file.", null);
        return (true, string.Empty, material.FilePath);
    }

    private static MaterialResponseDto MapToDto(StudyMaterial m) => new()
    {
        Id             = m.Id,
        Title          = m.Title,
        Description    = m.Description,
        FilePath       = m.FilePath,
        LinkUrl        = m.LinkUrl,
        Type           = m.FilePath != null ? "file" : "link",
        UploadedBy     = m.UploadedBy,
        UploadedByName = m.UploadedByAdmin?.Name ?? string.Empty,
        UploadedAt     = m.UploadedAt
    };
}
