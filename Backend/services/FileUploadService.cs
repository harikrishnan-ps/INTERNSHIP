using InternshipPortal.Utils;

namespace InternshipPortal.Services;

public interface IFileUploadService
{
    Task<string> UploadResumeAsync(IFormFile file);
    Task<string> UploadAcademicDocumentAsync(IFormFile file);
    Task<string> UploadStudyMaterialAsync(IFormFile file);
    void DeleteFile(string? relativePath);
}

public class FileUploadService : IFileUploadService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<FileUploadService> _logger;

    private readonly long _maxFileSize;
    private readonly string _resumesPath;
    private readonly string _documentsPath;
    private readonly string _materialsPath;

    public FileUploadService(IConfiguration configuration, ILogger<FileUploadService> logger)
    {
        _configuration = configuration;
        _logger = logger;

        _maxFileSize = long.TryParse(_configuration["FileUpload:MaxFileSizeBytes"], out var size)
            ? size : 10_485_760; // 10 MB default

        _resumesPath   = _configuration["FileUpload:ResumesPath"]   ?? "uploads/resumes";
        _documentsPath = _configuration["FileUpload:DocumentsPath"] ?? "uploads/documents";
        _materialsPath = _configuration["FileUpload:MaterialsPath"] ?? "uploads/materials";
    }

    public async Task<string> UploadResumeAsync(IFormFile file)
    {
        ValidateFile(file, allowedExtensions: [".pdf", ".doc", ".docx"]);
        var path = await FileHelper.SaveFileAsync(file, _resumesPath);
        _logger.LogInformation("Resume uploaded: {Path}", path);
        return path;
    }

    public async Task<string> UploadAcademicDocumentAsync(IFormFile file)
    {
        ValidateFile(file, allowedExtensions: [".pdf", ".doc", ".docx"]);
        var path = await FileHelper.SaveFileAsync(file, _documentsPath);
        _logger.LogInformation("Academic document uploaded: {Path}", path);
        return path;
    }

    public async Task<string> UploadStudyMaterialAsync(IFormFile file)
    {
        ValidateFile(file, allowedExtensions:
            [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".zip", ".mp4", ".png", ".jpg", ".jpeg"]);
        var path = await FileHelper.SaveFileAsync(file, _materialsPath);
        _logger.LogInformation("Study material uploaded: {Path}", path);
        return path;
    }

    public void DeleteFile(string? relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath)) return;
        FileHelper.DeleteFile(relativePath);
        _logger.LogInformation("File deleted: {Path}", relativePath);
    }

    private void ValidateFile(IFormFile file, string[] allowedExtensions)
    {
        if (file == null || file.Length == 0)
            throw new ArgumentException("No file provided or file is empty.");

        if (file.Length > _maxFileSize)
            throw new ArgumentException($"File size exceeds the maximum allowed size of {_maxFileSize / 1_048_576} MB.");

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(ext))
            throw new ArgumentException(
                $"File type '{ext}' is not allowed. Allowed types: {string.Join(", ", allowedExtensions)}");
    }
}
