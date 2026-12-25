from email.message import EmailMessage
import logging
import smtplib

from ..config import get_settings

logger = logging.getLogger("macche_dubati.email")


def send_registration_otp_email(to_email: str, full_name: str, otp: str, ttl_minutes: int) -> bool:
    """Sends a 6-digit registration OTP via SMTP if configured; returns True if emailed."""
    settings = get_settings()
    if not settings.smtp_configured:
        logger.warning("[DEV OTP] Registration OTP for %s is %s (valid %d min)", to_email, otp, ttl_minutes)
        return False

    msg = EmailMessage()
    msg["Subject"] = f"{otp} is your Macche Dubati verification code"
    msg["From"] = f"{settings.smtp_from_name} <{settings.smtp_from_email}>"
    msg["To"] = to_email

    msg.set_content(
        f"Namaskara {full_name},\n\n"
        f"Your Macche Dubati verification code is: {otp}\n\n"
        f"This code expires in {ttl_minutes} minutes. If you did not request this, please ignore this email.\n\n"
        f"— Macche Dubati Artisan Collective, Karnataka"
    )
    msg.add_alternative(
        f"""
        <div style="font-family: Georgia, serif; background:#FAF6F0; padding:24px; color:#221E1B;">
          <div style="max-width:480px; margin:0 auto; background:#FFFFFF; border:1px solid #DFD2BE; border-radius:16px; padding:28px;">
            <p style="font-size:12px; letter-spacing:2px; text-transform:uppercase; color:#B85032; font-weight:bold; margin:0 0 8px;">Macche Dubati • Karnataka</p>
            <h2 style="margin:0 0 12px; color:#1E2F4D;">Verify your email address</h2>
            <p style="font-family: sans-serif; font-size:14px; color:#5D534B; line-height:1.6;">
              Namaskara {full_name}, enter this one-time code to finish creating your collector account:
            </p>
            <div style="margin:20px 0; padding:16px; text-align:center; background:#EFE6D8; border-radius:12px; font-family: monospace; font-size:28px; font-weight:bold; letter-spacing:8px; color:#1E2F4D;">
              {otp}
            </div>
            <p style="font-family: sans-serif; font-size:12px; color:#5D534B;">
              Valid for {ttl_minutes} minutes. Never share this code with anyone.
            </p>
          </div>
        </div>
        """,
        subtype="html",
    )

    try:
        if settings.smtp_port == 465:
            with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, timeout=15) as server:
                server.login(settings.smtp_user, settings.smtp_password)
                server.send_message(msg)
        else:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
                server.starttls()
                server.login(settings.smtp_user, settings.smtp_password)
                server.send_message(msg)
    except (smtplib.SMTPException, OSError, TimeoutError) as exc:
        logger.exception("Failed to send registration OTP email to %s: %s", to_email, exc)
        return False

    return True
