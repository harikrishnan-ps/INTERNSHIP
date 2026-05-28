using InternshipPortal.Data;
using InternshipPortal.DTOs.Student;
using InternshipPortal.DTOs.Internship;
using InternshipPortal.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace InternshipPortal.Services;

public interface IStudentService
{
    Task<StudentProfileDto?> GetProfileAsync(int studentId);
    Task<(bool success, string message)> UpdateProfileAsync(int studentId, UpdateStudentDto dto);
    Task<(bool success, string message)> UpdateResumePathAsync(int studentId, string path);
    Task<(bool success, string message)> UpdateAcademicDocumentPathAsync(int studentId, string path);
    Task<IEnumerable<InternshipResponseDto>> GetEligibleInternshipsAsync(int studentId);
    Task<(bool success, string message)> ApplyForInternshipAsync(int studentId, int internshipId);
    Task<IEnumerable<object>> GetMyApplicationsAsync(int studentId);
}

public class StudentService : IStudentService
{
    private readonly AppDbContext _db;

    public StudentService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<StudentProfileDto?> GetProfileAsync(int studentId)
    {
        var student = await _db.Students.FindAsync(studentId);
        if (student == null) return null;

        return MapToProfileDto(student);
    }

    public async Task<(bool success, string message)> UpdateProfileAsync(int studentId, UpdateStudentDto dto)
    {
        var student = await _db.Students.FindAsync(studentId);
        if (student == null) return (false, "Student not found.");

        if (dto.Name is not null) student.Name = dto.Name.Trim();
        if (dto.College is not null) student.College = dto.College.Trim();
        if (dto.Cgpa.HasValue) student.Cgpa = dto.Cgpa.Value;
        if (dto.BacklogCount.HasValue) student.BacklogCount = dto.BacklogCount.Value;
        if (dto.Skills is not null) student.Skills = JsonSerializer.Serialize(dto.Skills);

        await _db.SaveChangesAsync();
        return (true, "Profile updated successfully.");
    }

    public async Task<(bool success, string message)> UpdateResumePathAsync(int studentId, string path)
    {
        var student = await _db.Students.FindAsync(studentId);
        if (student == null) return (false, "Student not found.");
        student.ResumePath = path;
        await _db.SaveChangesAsync();
        return (true, "Resume uploaded successfully.");
    }

    public async Task<(bool success, string message)> UpdateAcademicDocumentPathAsync(int studentId, string path)
    {
        var student = await _db.Students.FindAsync(studentId);
        if (student == null) return (false, "Student not found.");
        student.AcademicDocumentPath = path;
        await _db.SaveChangesAsync();
        return (true, "Academic document uploaded successfully.");
    }

    public async Task<IEnumerable<InternshipResponseDto>> GetEligibleInternshipsAsync(int studentId)
    {
        var student = await _db.Students.FindAsync(studentId);
        if (student == null) return [];

        // Get IDs of internships the student already applied for
        var appliedInternshipIds = await _db.Applications
            .Where(a => a.StudentId == studentId)
            .Select(a => a.InternshipId)
            .ToListAsync();

        var now = DateTime.UtcNow;

        // Fetch active internships that meet eligibility criteria
        var internships = await _db.Internships
            .Where(i =>
                i.Status == InternshipStatus.Active &&
                i.Deadline > now &&
                i.MinimumCgpa <= student.Cgpa &&
                i.MaximumBacklogs >= student.BacklogCount &&
                !appliedInternshipIds.Contains(i.Id))
            .Include(i => i.Applications)
            .ToListAsync();

        return internships.Select(i => MapToResponseDto(i));
    }

    public async Task<(bool success, string message)> ApplyForInternshipAsync(int studentId, int internshipId)
    {
        var student = await _db.Students.FindAsync(studentId);
        if (student == null) return (false, "Student not found.");

        var internship = await _db.Internships.FindAsync(internshipId);
        if (internship == null) return (false, "Internship not found.");

        // Eligibility checks
        if (internship.Status == InternshipStatus.Expired || internship.Deadline < DateTime.UtcNow)
            return (false, "This internship has expired and is no longer accepting applications.");

        if (student.Cgpa < internship.MinimumCgpa)
            return (false, $"Your CGPA ({student.Cgpa}) does not meet the minimum requirement ({internship.MinimumCgpa}).");

        if (student.BacklogCount > internship.MaximumBacklogs)
            return (false, $"Your backlog count ({student.BacklogCount}) exceeds the maximum allowed ({internship.MaximumBacklogs}).");

        // Duplicate application check
        var alreadyApplied = await _db.Applications
            .AnyAsync(a => a.StudentId == studentId && a.InternshipId == internshipId);
        if (alreadyApplied)
            return (false, "You have already applied to this internship.");

        _db.Applications.Add(new Application
        {
            StudentId     = studentId,
            InternshipId  = internshipId,
            Status        = ApplicationStatus.Pending,
            AppliedAt     = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        return (true, "Application submitted successfully.");
    }

    public async Task<IEnumerable<object>> GetMyApplicationsAsync(int studentId)
    {
        var apps = await _db.Applications
            .Where(a => a.StudentId == studentId)
            .Include(a => a.Internship)
            .OrderByDescending(a => a.AppliedAt)
            .Select(a => new
            {
                a.Id,
                a.InternshipId,
                InternshipTitle = a.Internship.Title,
                InternshipDeadline = a.Internship.Deadline,
                Status = a.Status.ToString(),
                a.AppliedAt
            })
            .ToListAsync();

        return apps;
    }

    // ─── Mapping ──────────────────────────────────────────────────────────────

    private static StudentProfileDto MapToProfileDto(Student s)
    {
        var skills = new List<string>();
        try { skills = JsonSerializer.Deserialize<List<string>>(s.Skills) ?? []; } catch { }

        return new StudentProfileDto
        {
            Id                    = s.Id,
            Name                  = s.Name,
            Email                 = s.Email,
            College               = s.College,
            Cgpa                  = s.Cgpa,
            BacklogCount          = s.BacklogCount,
            Skills                = skills,
            ResumePath            = s.ResumePath,
            AcademicDocumentPath  = s.AcademicDocumentPath,
            IsVerified            = s.IsVerified,
            CreatedAt             = s.CreatedAt
        };
    }

    private static InternshipResponseDto MapToResponseDto(Internship i)
    {
        var skills = new List<string>();
        try { skills = JsonSerializer.Deserialize<List<string>>(i.RequiredSkills) ?? []; } catch { }

        return new InternshipResponseDto
        {
            Id                = i.Id,
            Title             = i.Title,
            Description       = i.Description,
            RequiredSkills    = skills,
            MinimumCgpa       = i.MinimumCgpa,
            MaximumBacklogs   = i.MaximumBacklogs,
            Deadline          = i.Deadline,
            Openings          = i.Openings,
            Status            = i.Status.ToString(),
            CreatedAt         = i.CreatedAt,
            ApplicationCount  = i.Applications?.Count ?? 0
        };
    }
}
