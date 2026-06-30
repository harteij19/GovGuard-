import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from config.settings import get_settings

logger = logging.getLogger(__name__)


async def send_onboarding_email(to_email: str, candidate_name: str, role: str, approved_admin: bool = False, rejected: bool = False, direct_rejection: bool = False) -> dict:
    settings = get_settings()
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        logger.warning("SMTP not configured, skipping real email")
        return {"status": "skipped", "reason": "SMTP not configured"}

    msg = MIMEMultipart('alternative')
    if direct_rejection:
        subject_prefix = "Application Update"
    elif rejected:
        subject_prefix = "Onboarding Update"
    else:
        subject_prefix = "Welcome aboard"
        
    msg['Subject'] = f'{subject_prefix} - GovGuard Offer for {role}'
    msg['From'] = settings.SMTP_FROM or settings.SMTP_USER
    msg['To'] = to_email

    html = f"""
    <html>
    <body style="font-family: 'Segoe UI', Arial, sans-serif; background: #0b0c10; color: #ffffff; padding: 40px;">
      <div style="max-width: 600px; margin: 0 auto; background: #1a1b2e; border-radius: 16px; padding: 40px; border: 1px solid rgba(255,255,255,0.1);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #6366f1; margin: 0;">🛡️ GovGuard</h1>
          <p style="color: #9ca3af; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">Powered by ArmorIQ</p>
        </div>
        <h2 style="color: #ffffff; margin-bottom: 20px;">{subject_prefix}, {candidate_name}! {"🎉" if not rejected and not direct_rejection else ("🛡️" if rejected else "")}</h2>
        <p style="color: #d1d5db; line-height: 1.8; font-size: 16px;">
          {f'Thank you for your interest in the <strong style="color: #6366f1;">{role}</strong> position. After careful review, we have decided to move forward with other candidates at this time.' if direct_rejection else (f'Your application for <strong style="color: #6366f1;">{role}</strong> is progressing. However, your request for Admin Access was <strong>denied</strong> by our HR manager. Standard onboarding will continue.' if rejected else f'We are thrilled to inform you that your application for the position of <strong style="color: #6366f1;">{role}</strong> has been approved.{" <strong>Additionally, your Admin Access was cryptographically approved!</strong>" if approved_admin else ""}')}
        </p>
        {"" if direct_rejection else f'''<div style="background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.3); border-radius: 12px; padding: 20px; margin: 24px 0;">
          <h3 style="color: #6366f1; margin-top: 0;">📋 Next Steps</h3>
          <ul style="color: #d1d5db; padding-left: 20px; margin-bottom: 0;">
            <li>Look out for an email from IT with your credentials</li>
            <li>Review the employee handbook</li>
            <li>Schedule your onboarding session</li>
          </ul>
        </div>'''}
        <p style="color: #d1d5db; line-height: 1.8;">
          Our autonomous onboarding agent is handling all the setup. You'll receive
          individual confirmations as each step completes.
        </p>
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.1);">
          <p style="color: #6b7280; font-size: 12px;">This is an automated message from GovGuard's ArmorIQ system.</p>
          <p style="color: #6b7280; font-size: 12px;">All actions are cryptographically signed and audited.</p>
        </div>
      </div>
    </body>
    </html>
    """

    msg.attach(MIMEText(html, 'html'))

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        logger.info(f"Onboarding email sent to {to_email}")
        return {"status": "sent", "to": to_email}
    except Exception as e:
        logger.error(f"Failed to send email: {e}")
        return {"status": "failed", "error": str(e)}
