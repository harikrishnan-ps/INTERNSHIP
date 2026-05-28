using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace InternshipPortal.Services;

public interface IEmailService
{
    Task SendOtpEmailAsync(string toEmail, string toName, string otp, string purpose);
    Task SendApplicationStatusEmailAsync(string toEmail, string toName, string internshipTitle, string status);
}

public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    private async Task SendEmailAsync(string toEmail, string toName, string subject, string htmlBody)
    {
        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(
                _configuration["Email:FromName"],
                _configuration["Email:FromAddress"]));
            message.To.Add(new MailboxAddress(toName, toEmail));
            message.Subject = subject;

            var bodyBuilder = new BodyBuilder { HtmlBody = htmlBody };
            message.Body = bodyBuilder.ToMessageBody();

            using var client = new SmtpClient();
            var useSsl = bool.TryParse(_configuration["Email:UseSsl"], out var ssl) && ssl;
            var useStartTls = bool.TryParse(_configuration["Email:UseStartTls"], out var tls) && tls;
            var port = int.TryParse(_configuration["Email:SmtpPort"], out var p) ? p : 587;

            var secureOption = useSsl
                ? SecureSocketOptions.SslOnConnect
                : (useStartTls ? SecureSocketOptions.StartTls : SecureSocketOptions.None);

            await client.ConnectAsync(_configuration["Email:SmtpHost"], port, secureOption);
            await client.AuthenticateAsync(
                _configuration["Email:Username"],
                _configuration["Email:Password"]);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Email sent to {Email} — Subject: {Subject}", toEmail, subject);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Email}", toEmail);
            // Do not rethrow — email failures should not break the API response
        }
    }

    public async Task SendOtpEmailAsync(string toEmail, string toName, string otp, string purpose)
    {
        var (subject, actionLabel) = purpose.ToLower() switch
        {
            "reset"  => ("Password Reset OTP — Internship Portal", "reset your password"),
            _        => ("Email Verification OTP — Internship Portal", "verify your email address")
        };

        var html = $"""
            <!DOCTYPE html>
            <html lang="en">
            <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
            <body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 0;">
                <tr><td align="center">
                  <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
                    <tr>
                      <td style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:36px 40px;text-align:center;">
                        <h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;">Internship Portal</h1>
                        <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">{subject}</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:40px;">
                        <p style="color:#374151;font-size:16px;margin:0 0 16px;">Hi <strong>{toName}</strong>,</p>
                        <p style="color:#6b7280;font-size:15px;margin:0 0 32px;">
                          Use the OTP below to {actionLabel}. This code expires in <strong>10 minutes</strong>.
                        </p>
                        <div style="text-align:center;margin:0 0 32px;">
                          <span style="display:inline-block;background:#f3f4f6;border:2px dashed #6366f1;border-radius:12px;padding:20px 48px;font-size:42px;font-weight:800;letter-spacing:12px;color:#4f46e5;font-family:monospace;">{otp}</span>
                        </div>
                        <p style="color:#9ca3af;font-size:13px;margin:0;">If you did not request this, please ignore this email. Do not share this OTP with anyone.</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="background:#f9fafb;padding:20px 40px;border-top:1px solid #e5e7eb;text-align:center;">
                        <p style="color:#9ca3af;font-size:12px;margin:0;">&copy; {DateTime.UtcNow.Year} Internship Portal. All rights reserved.</p>
                      </td>
                    </tr>
                  </table>
                </td></tr>
              </table>
            </body>
            </html>
            """;

        await SendEmailAsync(toEmail, toName, subject, html);
    }

    public async Task SendApplicationStatusEmailAsync(
        string toEmail, string toName, string internshipTitle, string status)
    {
        var isAccepted = status.Equals("Accepted", StringComparison.OrdinalIgnoreCase);

        var (subject, headerColor, headerGradient, statusIcon, statusMessage, bodyMessage) = isAccepted
            ? ("🎉 Congratulations! Application Accepted",
               "#059669",
               "linear-gradient(135deg,#10b981 0%,#059669 100%)",
               "✅",
               "Application Accepted!",
               $"We are thrilled to inform you that your application for <strong>{internshipTitle}</strong> has been <strong>accepted</strong>. Our team will contact you shortly with the next steps.")
            : ("Application Status Update — Internship Portal",
               "#dc2626",
               "linear-gradient(135deg,#f87171 0%,#dc2626 100%)",
               "❌",
               "Application Not Selected",
               $"Thank you for your interest in <strong>{internshipTitle}</strong>. After careful review, we regret to inform you that your application was not selected this time. We encourage you to apply for future opportunities.");

        var html = $"""
            <!DOCTYPE html>
            <html lang="en">
            <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
            <body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 0;">
                <tr><td align="center">
                  <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
                    <tr>
                      <td style="background:{headerGradient};padding:36px 40px;text-align:center;">
                        <div style="font-size:48px;margin-bottom:12px;">{statusIcon}</div>
                        <h1 style="color:#fff;margin:0;font-size:22px;font-weight:700;">{statusMessage}</h1>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:40px;">
                        <p style="color:#374151;font-size:16px;margin:0 0 16px;">Hi <strong>{toName}</strong>,</p>
                        <p style="color:#6b7280;font-size:15px;margin:0 0 24px;line-height:1.6;">{bodyMessage}</p>
                        <div style="background:#f3f4f6;border-radius:8px;padding:16px 20px;margin:0 0 24px;">
                          <p style="margin:0;color:#374151;font-size:14px;"><strong>Internship:</strong> {internshipTitle}</p>
                          <p style="margin:8px 0 0;color:#374151;font-size:14px;"><strong>Status:</strong> <span style="color:{headerColor};font-weight:600;">{status}</span></p>
                        </div>
                        <p style="color:#9ca3af;font-size:13px;margin:0;">Thank you for using the Internship Portal. Best of luck in your career journey!</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="background:#f9fafb;padding:20px 40px;border-top:1px solid #e5e7eb;text-align:center;">
                        <p style="color:#9ca3af;font-size:12px;margin:0;">&copy; {DateTime.UtcNow.Year} Internship Portal. All rights reserved.</p>
                      </td>
                    </tr>
                  </table>
                </td></tr>
              </table>
            </body>
            </html>
            """;

        await SendEmailAsync(toEmail, toName, subject, html);
    }
}
