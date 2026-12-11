<?php
/**
 * Shivbuildcon – Contact Form Mailer
 * Requires PHPMailer: composer require phpmailer/phpmailer
 *
 * Gmail SMTP credentials stored in config below.
 * All email is sent FROM and TO sshivbuildcon@gmail.com
 */

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

/* ── Autoloader ─────────────────────────────────────────── */
require __DIR__ . '/vendor/autoload.php';

/* ── SMTP config ────────────────────────────────────────── */
const SMTP_HOST = 'smtp.hostinger.com';            // Hostinger SMTP server
const SMTP_USER = 'akshay.wagh@shivbuildcon.com'; // Email address
const SMTP_PASS = 'Akshay.Wagh@2026';             // Email account password
const NOTIFY_TO = 'akshay.wagh@shivbuildcon.com'; // Recipient of enquiry emails

/* ── Helpers ─────────────────────────────────────────────── */
function sanitize(string $v): string {
    return htmlspecialchars(trim(strip_tags($v)), ENT_QUOTES, 'UTF-8');
}

function respond(bool $success, string $message): never {
    header('Content-Type: application/json');
    echo json_encode(['success' => $success, 'message' => $message]);
    exit;
}

/* ── Only accept POST ────────────────────────────────────── */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}

/* ── Input validation ───────────────────────────────────── */
$name    = sanitize($_POST['name']    ?? '');
$phone   = sanitize($_POST['phone']   ?? '');
$email   = sanitize($_POST['email']   ?? '');
$service = sanitize($_POST['service'] ?? '');
$message = sanitize($_POST['message'] ?? '');

if ($name === '' || $phone === '') {
    respond(false, 'Name and phone number are required.');
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter a valid email address.');
}

/* ── Build HTML email body ──────────────────────────────── */
$year    = date('Y');
$date    = date('d M Y, h:i A');
$emailDisplay = $email !== '' ? $email : '—';

$htmlBody = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>New Enquiry – Shivbuildcon</title>
</head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:'Segoe UI',Arial,sans-serif;">

  <!-- Wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f2f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.10);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#0f3460 0%,#1a1a2e 100%);padding:36px 40px;text-align:center;">
            <img src="https://via.placeholder.com/140x50/ffffff/ff6b35?text=SHIVBUILDCON" alt="Shivbuildcon" style="height:46px;margin-bottom:12px;" onerror="this.style.display='none'"/>
            <h1 style="margin:0;color:#ff6b35;font-size:22px;font-weight:700;letter-spacing:1px;">SHIVBUILDCON</h1>
            <p style="margin:4px 0 0;color:rgba(255,255,255,0.65);font-size:12px;letter-spacing:2px;text-transform:uppercase;">Building Dreams, Constructing Reality</p>
          </td>
        </tr>

        <!-- Alert Banner -->
        <tr>
          <td style="background:#ff6b35;padding:14px 40px;text-align:center;">
            <p style="margin:0;color:#fff;font-size:14px;font-weight:600;letter-spacing:0.5px;">
              📬 &nbsp;New Website Enquiry Received
            </p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            <p style="margin:0 0 24px;color:#374151;font-size:15px;line-height:1.6;">
              Hello <strong>Akshay</strong>, you have received a new enquiry from the Shivbuildcon website. Details are below:
            </p>

            <!-- Details Table -->
            <table width="100%" cellpadding="0" cellspacing="0" style="border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
              <tr style="background:#f9fafb;">
                <td style="padding:14px 20px;width:140px;font-size:13px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e5e7eb;">Name</td>
                <td style="padding:14px 20px;font-size:15px;font-weight:600;color:#111827;border-bottom:1px solid #e5e7eb;">{$name}</td>
              </tr>
              <tr>
                <td style="padding:14px 20px;font-size:13px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e5e7eb;">Phone</td>
                <td style="padding:14px 20px;font-size:15px;font-weight:600;color:#111827;border-bottom:1px solid #e5e7eb;">
                  <a href="tel:{$phone}" style="color:#ff6b35;text-decoration:none;">{$phone}</a>
                </td>
              </tr>
              <tr style="background:#f9fafb;">
                <td style="padding:14px 20px;font-size:13px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e5e7eb;">Email</td>
                <td style="padding:14px 20px;font-size:15px;color:#111827;border-bottom:1px solid #e5e7eb;">{$emailDisplay}</td>
              </tr>
              <tr>
                <td style="padding:14px 20px;font-size:13px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e5e7eb;">Service</td>
                <td style="padding:14px 20px;border-bottom:1px solid #e5e7eb;">
                  <span style="display:inline-block;background:rgba(255,107,53,0.1);border:1px solid rgba(255,107,53,0.3);color:#ff6b35;font-size:13px;font-weight:600;padding:4px 14px;border-radius:50px;">{$service}</span>
                </td>
              </tr>
              <tr style="background:#f9fafb;">
                <td style="padding:14px 20px;font-size:13px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;vertical-align:top;">Message</td>
                <td style="padding:14px 20px;font-size:14px;color:#374151;line-height:1.7;">{$message}</td>
              </tr>
            </table>

            <!-- Date received -->
            <p style="margin:20px 0 0;font-size:12px;color:#9ca3af;text-align:right;">
              Received: {$date}
            </p>

            <!-- CTA Buttons -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
              <tr>
                <td align="center">
                  <a href="tel:{$phone}" style="display:inline-block;background:#ff6b35;color:#fff;font-size:14px;font-weight:700;text-decoration:none;padding:13px 28px;border-radius:50px;margin:0 6px;">
                    📞 Call Back
                  </a>
                  <a href="https://wa.me/91{$phone}" style="display:inline-block;background:#25d366;color:#fff;font-size:14px;font-weight:700;text-decoration:none;padding:13px 28px;border-radius:50px;margin:0 6px;">
                    💬 WhatsApp
                  </a>
                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#1a1a2e;padding:24px 40px;text-align:center;">
            <p style="margin:0 0 6px;color:rgba(255,255,255,0.85);font-size:13px;font-weight:600;">Shivbuildcon</p>
            <p style="margin:0 0 6px;color:rgba(255,255,255,0.45);font-size:12px;">Depo Road, Beside AA Corner, Vaijapur, Dist. Chhatrapati Sambhajinagar, Maharashtra</p>
            <p style="margin:0;color:rgba(255,255,255,0.3);font-size:11px;">&copy; {$year} Shivbuildcon. All rights reserved.</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>

</body>
</html>
HTML;

/* ── Plain-text fallback ─────────────────────────────────── */
$textBody = "New Enquiry – Shivbuildcon\n"
          . "==========================\n"
          . "Name    : {$name}\n"
          . "Phone   : {$phone}\n"
          . "Email   : {$emailDisplay}\n"
          . "Service : {$service}\n"
          . "Message :\n{$message}\n"
          . "\nReceived: {$date}";

/* ── Send via PHPMailer + Gmail SMTP ────────────────────── */
$mail = new PHPMailer(true);

try {
    // SMTP settings
    $mail->isSMTP();
    $mail->Host       = SMTP_HOST;
    $mail->SMTPAuth   = true;
    $mail->Username   = SMTP_USER;
    $mail->Password   = SMTP_PASS;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;

    // Sender & recipient
    $mail->setFrom(SMTP_USER, 'Shivbuildcon Website');
    $mail->addAddress(NOTIFY_TO, 'Akshay Wagh – Shivbuildcon');

    // Reply-to visitor's email (if provided)
    if ($email !== '') {
        $mail->addReplyTo($email, $name);
    }

    // Content
    $mail->isHTML(true);
    $mail->CharSet  = 'UTF-8';
    $mail->Subject  = "New Enquiry from {$name} – " . ($service ?: 'Shivbuildcon Website');
    $mail->Body     = $htmlBody;
    $mail->AltBody  = $textBody;

    $mail->send();

    respond(true, 'Thank you! Your message has been sent successfully. We will contact you shortly.');

} catch (Exception $e) {
    // Log error server-side (do not expose SMTP details to client)
    error_log('Shivbuildcon Mailer Error: ' . $mail->ErrorInfo);
    respond(false, 'Sorry, there was an error sending your message. Please call us directly at +91 95953 28788.');
}
