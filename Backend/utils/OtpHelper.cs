using System.Security.Cryptography;

namespace InternshipPortal.Utils;

public static class OtpHelper
{
    /// <summary>Generates a cryptographically secure 6-digit OTP.</summary>
    public static string GenerateOtp()
    {
        // Use RandomNumberGenerator to avoid biased modulo
        var bytes = new byte[4];
        RandomNumberGenerator.Fill(bytes);
        var number = BitConverter.ToUInt32(bytes, 0) % 1_000_000;
        return number.ToString("D6");
    }

    /// <summary>Returns true if the OTP record is still valid (not expired, not used).</summary>
    public static bool IsValid(DateTime expiresAt, bool isUsed) =>
        !isUsed && DateTime.UtcNow <= expiresAt;
}
