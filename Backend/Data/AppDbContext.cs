using Microsoft.EntityFrameworkCore;
using InternshipPortal.Models;

namespace InternshipPortal.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // DbSets
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Admin> Admins => Set<Admin>();
    public DbSet<Internship> Internships => Set<Internship>();
    public DbSet<Application> Applications => Set<Application>();
    public DbSet<StudyMaterial> StudyMaterials => Set<StudyMaterial>();
    public DbSet<Feedback> Feedbacks => Set<Feedback>();
    public DbSet<OtpVerification> OtpVerifications => Set<OtpVerification>();
    public DbSet<FeedbackSetting> FeedbackSettings => Set<FeedbackSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ─── Student ──────────────────────────────────────────────────
        modelBuilder.Entity<Student>(entity =>
        {
            entity.HasIndex(s => s.Email).IsUnique();
            entity.Property(s => s.Cgpa).HasPrecision(4, 2);
            entity.Property(s => s.IsVerified).HasDefaultValue(false);
            entity.Property(s => s.BacklogCount).HasDefaultValue(0);
            entity.Property(s => s.Skills).HasDefaultValue("[]");
            entity.Property(s => s.CreatedAt).HasDefaultValueSql("UTC_TIMESTAMP()");
        });

        // ─── Admin ────────────────────────────────────────────────────
        modelBuilder.Entity<Admin>(entity =>
        {
            entity.HasIndex(a => a.Email).IsUnique();
            entity.Property(a => a.CreatedAt).HasDefaultValueSql("UTC_TIMESTAMP()");
        });

        // ─── Internship ───────────────────────────────────────────────
        modelBuilder.Entity<Internship>(entity =>
        {
            entity.Property(i => i.MinimumCgpa).HasPrecision(4, 2);
            entity.Property(i => i.Status)
                  .HasConversion<string>()
                  .HasDefaultValue(InternshipStatus.Active);
            entity.Property(i => i.RequiredSkills).HasDefaultValue("[]");
            entity.Property(i => i.CreatedAt).HasDefaultValueSql("UTC_TIMESTAMP()");

            // Index for efficient querying of active/deadline filtered internships
            entity.HasIndex(i => new { i.Status, i.Deadline });
        });

        // ─── Application ──────────────────────────────────────────────
        modelBuilder.Entity<Application>(entity =>
        {
            // Unique constraint: one application per student per internship
            entity.HasIndex(a => new { a.StudentId, a.InternshipId }).IsUnique();

            entity.HasIndex(a => a.StudentId);
            entity.HasIndex(a => a.InternshipId);

            entity.Property(a => a.Status)
                  .HasConversion<string>()
                  .HasDefaultValue(ApplicationStatus.Pending);

            entity.Property(a => a.AppliedAt).HasDefaultValueSql("UTC_TIMESTAMP()");

            entity.HasOne(a => a.Student)
                  .WithMany(s => s.Applications)
                  .HasForeignKey(a => a.StudentId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(a => a.Internship)
                  .WithMany(i => i.Applications)
                  .HasForeignKey(a => a.InternshipId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ─── StudyMaterial ────────────────────────────────────────────
        modelBuilder.Entity<StudyMaterial>(entity =>
        {
            entity.Property(m => m.UploadedAt).HasDefaultValueSql("UTC_TIMESTAMP()");

            entity.HasOne(m => m.UploadedByAdmin)
                  .WithMany(a => a.UploadedMaterials)
                  .HasForeignKey(m => m.UploadedBy)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // ─── Feedback ─────────────────────────────────────────────────
        modelBuilder.Entity<Feedback>(entity =>
        {
            entity.HasIndex(f => f.StudentId);
            entity.Property(f => f.SubmittedAt).HasDefaultValueSql("UTC_TIMESTAMP()");

            entity.HasOne(f => f.Student)
                  .WithMany(s => s.Feedbacks)
                  .HasForeignKey(f => f.StudentId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ─── OTP ──────────────────────────────────────────────────────
        modelBuilder.Entity<OtpVerification>(entity =>
        {
            entity.HasIndex(o => o.Email);
            entity.Property(o => o.IsUsed).HasDefaultValue(false);
            entity.Property(o => o.CreatedAt).HasDefaultValueSql("UTC_TIMESTAMP()");
        });

        // ─── FeedbackSetting ──────────────────────────────────────────
        modelBuilder.Entity<FeedbackSetting>(entity =>
        {
            entity.Property(f => f.IsOpen).HasDefaultValue(false);
            entity.Property(f => f.UpdatedAt).HasDefaultValueSql("UTC_TIMESTAMP()");
        });
    }
}
