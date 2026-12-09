import json
import logging
import threading
import urllib.request
from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone
from django.utils.html import escape

logger = logging.getLogger(__name__)


def _send_via_resend(subject, body, html_body, recipient_list):
    api_key = getattr(settings, 'RESEND_API_KEY', '')
    from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', 'onboarding@resend.dev')
    payload = {
        'from': from_email,
        'to': recipient_list,
        'subject': subject,
        'text': body,
    }
    if html_body:
        payload['html'] = html_body
    req = urllib.request.Request(
        'https://api.resend.com/emails',
        data=json.dumps(payload).encode('utf-8'),
        headers={
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json',
            'User-Agent': 'GreenTrack/1.0',
        },
        method='POST',
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        return resp.status


def _send_sync(subject, body, html_body, recipient_list):
    if getattr(settings, 'RESEND_API_KEY', ''):
        _send_via_resend(subject, body, html_body, recipient_list)
        return
    send_mail(
        subject=subject,
        message=body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=recipient_list,
        html_message=html_body,
        fail_silently=False,
    )


def _deliver(subject, body, html_body, recipient_list):
    try:
        _send_sync(subject, body, html_body, recipient_list)
    except Exception:
        logger.exception("Failed to send notification email: %s", subject)


def send_notification_email(subject, body, html_body=None, *, async_send=True):
    """Send an email to ADMIN_ALERT_EMAIL (synchronously for OTPs or async for alerts)."""
    recipient = getattr(settings, 'ADMIN_ALERT_EMAIL', '') or 'greentrackmartialartsacademy@gmail.com'
    recipients = [recipient]
    body_with_notice = (
        f"{body}\n\n---\n"
        "This is an automated email from Greentrack Martial Arts Academy. Please do not reply."
    )
    if async_send:
        threading.Thread(target=_deliver, args=(subject, body_with_notice, html_body, recipients), daemon=True).start()
        return True
    _send_sync(subject, body_with_notice, html_body, recipients)
    return True


def _render_email_html(badge_text, badge_color, title, intro, rows, highlight_html="", note=""):
    """Build a responsive, inline-styled Greentrack Martial Arts HTML email."""
    rows_html = "".join(
        f"""
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;color:#64748B;font-size:13px;font-weight:700;width:36%;vertical-align:top;">
            {escape(str(label))}
          </td>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;color:#0F172A;font-size:14px;font-weight:600;vertical-align:top;">
            {escape(str(value))}
          </td>
        </tr>
        """
        for label, value in rows
    )
    note_html = (
        f'<p style="margin:20px 0 0;padding:12px 14px;border-radius:8px;background:#F8FAFC;border-left:3px solid #E6A23C;color:#475569;font-size:13px;line-height:1.5;">{escape(note)}</p>'
        if note
        else ""
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:24px 12px;background:#F1F5F9;font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 12px 32px rgba(15,23,42,0.08);">
    <tr>
      <td style="background:linear-gradient(135deg,#0B0E14 0%,#161D2C 70%,#2A1118 100%);padding:24px 28px;border-bottom:3px solid #E51E2A;">
        <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:{badge_color};color:#FFFFFF;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;">
          {escape(badge_text)}
        </span>
        <h1 style="margin:12px 0 4px;font-size:22px;line-height:1.25;color:#FFFFFF;font-weight:800;">
          {escape(title)}
        </h1>
        <p style="margin:0;font-size:13px;color:#CBD5E1;">
          Greentrack Martial Arts Academy &bull; Kung-Fu &amp; Karate
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">
          {escape(intro)}
        </p>
        {highlight_html}
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #E5E7EB;border-radius:10px;overflow:hidden;">
          {rows_html}
        </table>
        {note_html}
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background:#F8FAFC;border-top:1px solid #E2E8F0;text-align:center;font-size:12px;color:#64748B;line-height:1.5;">
        <div>Automated notification from <strong>Greentrack Martial Arts Academy</strong></div>
        <div style="margin-top:4px;color:#94A3B8;font-size:11px;">Please do not reply to this email &mdash; this is an automated system message.</div>
      </td>
    </tr>
  </table>
</body>
</html>"""


def send_admin_otp_email(otp_code, username, ip_address):
    """Deliver a 6-digit one-time verification code for Academy Admin sign-in."""
    now = timezone.localtime().strftime('%d %b %Y, %I:%M %p %Z')
    subject = f"[Greentrack Admin] Your Sign-In OTP: {otp_code}"
    body = (
        f"Greentrack Martial Arts Academy — Admin Sign-In Verification\n\n"
        f"Your 6-digit OTP code is: {otp_code}\n\n"
        f"This code expires in 5 minutes.\n"
        f"Admin Username: {username}\n"
        f"IP Address: {ip_address}\n"
        f"Time: {now}\n\n"
        f"If you did not request this sign-in, please change your admin password immediately."
    )
    highlight = f"""
    <div style="margin:0 0 20px;padding:18px;border-radius:12px;background:#0B0E14;text-align:center;border:1px solid #1E293B;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#E6A23C;margin-bottom:6px;">
        One-Time Verification Code
      </div>
      <div style="font-size:34px;font-weight:800;letter-spacing:10px;color:#FFFFFF;font-family:Consolas,monospace;">
        {escape(otp_code)}
      </div>
      <div style="font-size:12px;color:#94A3B8;margin-top:6px;">Valid for 5 minutes</div>
    </div>"""
    html_body = _render_email_html(
        badge_text="Admin OTP Verification",
        badge_color="#E51E2A",
        title="Confirm Your Admin Sign-In",
        intro="Use the 6-digit verification code below to complete your sign-in to the Academy Admin Panel.",
        rows=[
            ("Admin Username", username),
            ("IP Address", ip_address),
            ("Requested At", now),
            ("Expires In", "5 minutes"),
        ],
        highlight_html=highlight,
        note="If you did not attempt to sign in, ignore this code and update your admin password immediately.",
    )
    send_notification_email(subject, body, html_body=html_body, async_send=False)


def send_login_alert_email(username, ip_address, user_agent):
    """Notify ADMIN_ALERT_EMAIL whenever an administrator signs in."""
    now = timezone.localtime().strftime('%d %b %Y, %I:%M %p %Z')
    subject = f"[Greentrack Security Alert] Admin Sign-In ({username})"
    body = (
        f"An administrator has signed in to the Greentrack Academy Panel.\n\n"
        f"Username: {username}\n"
        f"Time: {now}\n"
        f"IP Address: {ip_address}\n"
        f"Device / Browser: {user_agent or 'Unknown'}\n\n"
        f"If this was not you, sign in and update your password immediately at /academy-panel/account/."
    )
    html_body = _render_email_html(
        badge_text="Security Alert",
        badge_color="#D97706",
        title="Administrator Sign-In Detected",
        intro="A successful sign-in to your Greentrack Academy Admin Panel was just completed.",
        rows=[
            ("Admin Username", username),
            ("Signed In At", now),
            ("IP Address", ip_address),
            ("Device / Browser", user_agent or "Unknown"),
        ],
        note="If you recognize this activity, no action is needed. Otherwise, change your admin password immediately at /academy-panel/account/.",
    )
    send_notification_email(subject, body, html_body=html_body, async_send=True)


def send_enquiry_notification(enquiry):
    """Notify ADMIN_ALERT_EMAIL when a visitor submits a contact enquiry."""
    now = timezone.localtime().strftime('%d %b %Y, %I:%M %p %Z')
    subject = f"[Greentrack Enquiry] {enquiry.subject} — {enquiry.name}"
    body = (
        f"New General Enquiry received on the Greentrack website:\n\n"
        f"Name: {enquiry.name}\n"
        f"Phone: {enquiry.phone}\n"
        f"Email: {enquiry.email or 'Not provided'}\n"
        f"Subject: {enquiry.subject}\n"
        f"Received: {now}\n\n"
        f"Message:\n{enquiry.message}\n\n"
        f"Review in Admin Panel: /academy-panel/enquiries/"
    )
    message_box = f"""
    <div style="margin:0 0 18px;padding:14px 16px;border-radius:10px;background:#F8FAFC;border-left:4px solid #E51E2A;">
      <div style="font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#64748B;margin-bottom:6px;">
        Enquiry Message
      </div>
      <div style="font-size:14px;line-height:1.6;color:#0F172A;white-space:pre-line;">{escape(enquiry.message)}</div>
    </div>"""
    html_body = _render_email_html(
        badge_text="New Enquiry",
        badge_color="#E51E2A",
        title=f"New Enquiry from {enquiry.name}",
        intro="A visitor submitted a new general enquiry on the Greentrack Martial Arts website.",
        rows=[
            ("Visitor Name", enquiry.name),
            ("Phone Number", enquiry.phone),
            ("Email", enquiry.email or "Not provided"),
            ("Subject", enquiry.subject),
            ("Received At", now),
        ],
        highlight_html=message_box,
        note="Open /academy-panel/enquiries/ in your Admin Panel to follow up and update the enquiry status.",
    )
    send_notification_email(subject, body, html_body=html_body, async_send=True)


def send_application_notification(application):
    """Notify ADMIN_ALERT_EMAIL when a visitor submits an admission/trial application."""
    now = timezone.localtime().strftime('%d %b %Y, %I:%M %p %Z')
    course_name = application.course.name if getattr(application, 'course', None) else 'General / Trial'
    subject = f"[Greentrack Admission] {application.student_name} ({application.reference})"
    body = (
        f"New Admission / Trial Application received:\n\n"
        f"Reference: {application.reference}\n"
        f"Applicant: {application.student_name}\n"
        f"Phone: {application.phone}\n"
        f"Email: {application.email or 'Not provided'}\n"
        f"Course: {course_name}\n"
        f"Submitted: {now}\n\n"
        f"Review in Admin Panel: /academy-panel/applications/"
    )
    ref_box = f"""
    <div style="margin:0 0 18px;padding:12px 16px;border-radius:10px;background:#0B0E14;color:#FFFFFF;display:flex;justify-content:space-between;align-items:center;">
      <span style="font-size:12px;color:#E6A23C;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Application Reference</span>
      <strong style="font-size:16px;letter-spacing:0.06em;margin-left:10px;">{escape(str(application.reference))}</strong>
    </div>"""
    html_body = _render_email_html(
        badge_text="New Admission",
        badge_color="#0F766E",
        title=f"New Application: {application.student_name}",
        intro="A new admission or trial class application has been submitted online.",
        rows=[
            ("Reference", application.reference),
            ("Applicant Name", application.student_name),
            ("Phone Number", application.phone),
            ("Email", application.email or "Not provided"),
            ("Selected Course", course_name),
            ("Preferred Branch", application.preferred_branch or "—"),
            ("Experience", application.experience),
            ("Current Belt / Grade", application.current_belt or "—"),
            ("Submitted At", now),
        ],
        highlight_html=ref_box,
        note="Open /academy-panel/applications/ in your Admin Panel to schedule a trial or update the application status.",
    )
    send_notification_email(subject, body, html_body=html_body, async_send=True)
