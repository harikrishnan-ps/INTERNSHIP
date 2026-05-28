namespace InternshipPortal.Utils;

public static class FileHelper
{
    private static readonly string[] AllowedDocumentExtensions =
        [".pdf", ".doc", ".docx"];

    private static readonly string[] AllowedMaterialExtensions =
        [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".zip", ".mp4", ".png", ".jpg", ".jpeg"];

    public static bool IsAllowedDocumentType(string fileName)
    {
        var ext = Path.GetExtension(fileName).ToLowerInvariant();
        return AllowedDocumentExtensions.Contains(ext);
    }

    public static bool IsAllowedMaterialType(string fileName)
    {
        var ext = Path.GetExtension(fileName).ToLowerInvariant();
        return AllowedMaterialExtensions.Contains(ext);
    }

    /// <summary>
    /// Generates a unique, safe filename by combining a GUID prefix with the sanitised original name.
    /// </summary>
    public static string GenerateSafeFileName(string originalFileName)
    {
        var ext = Path.GetExtension(originalFileName).ToLowerInvariant();
        var baseName = Path.GetFileNameWithoutExtension(originalFileName);
        // Remove unsafe characters from the original name
        var sanitised = string.Concat(baseName
            .Where(c => char.IsLetterOrDigit(c) || c == '_' || c == '-'));
        sanitised = sanitised.Length > 50 ? sanitised[..50] : sanitised;
        return $"{Guid.NewGuid():N}_{sanitised}{ext}";
    }

    /// <summary>
    /// Saves an uploaded file to disk and returns the relative path.
    /// </summary>
    public static async Task<string> SaveFileAsync(IFormFile file, string folderPath)
    {
        // Ensure directory exists
        Directory.CreateDirectory(folderPath);

        var safeFileName = GenerateSafeFileName(file.FileName);
        var fullPath = Path.Combine(folderPath, safeFileName);

        await using var stream = new FileStream(fullPath, FileMode.Create);
        await file.CopyToAsync(stream);

        // Return a normalised relative path (forward slashes for DB storage)
        return Path.Combine(folderPath, safeFileName).Replace("\\", "/");
    }

    /// <summary>Deletes a file if it exists on disk.</summary>
    public static void DeleteFile(string relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath)) return;
        if (File.Exists(relativePath))
            File.Delete(relativePath);
    }
}
