namespace InternshipPortal.DTOs.Dashboard;

public class DashboardStatsDto
{
    public int TotalStudents { get; set; }
    public int TotalInternships { get; set; }
    public int ActiveInternships { get; set; }
    public int ExpiredInternships { get; set; }
    public int TotalApplications { get; set; }
    public int PendingApplications { get; set; }
    public int AcceptedApplications { get; set; }
    public int RejectedApplications { get; set; }
    public int TotalStudyMaterials { get; set; }
    public int TotalFeedbacks { get; set; }
    public int VerifiedStudents { get; set; }
    public int UnverifiedStudents { get; set; }
}

public class InternshipAnalyticsDto
{
    public int InternshipId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int TotalApplications { get; set; }
    public int PendingApplications { get; set; }
    public int AcceptedApplications { get; set; }
    public int RejectedApplications { get; set; }
    public int Openings { get; set; }
    public DateTime Deadline { get; set; }
}
