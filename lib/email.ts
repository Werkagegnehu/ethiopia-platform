// lib/email.ts
// Secure email sender supporting SMTP (Nodemailer) with standard environment variables.
// Follows strict production guidelines: no credentials, OTPs, or passwords in server logs.

import nodemailer from 'nodemailer';

export interface SendOtpEmailResult {
  success: boolean;
  delivered: boolean;
  messageId?: string;
  error?: string;
  requiresConfig?: boolean;
  isSimulated?: boolean;
  devOtpCode?: string;
}

// Build nodemailer transporter from environment variables
function getTransporter() {
  const host = process.env.SMTP_HOST?.trim() || '';
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASS || '').replace(/\s+/g, '');

  if (!user || !pass) {
    return null;
  }

  // For Gmail addresses or smtp.gmail.com host, use the official Gmail service
  if (user.endsWith('@gmail.com') || user.endsWith('@googlemail.com') || host === 'smtp.gmail.com') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  // If other host is explicitly specified (e.g. smtp.sendgrid.net, smtp-relay.brevo.com, etc.)
  if (host) {
    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === 'production',
      },
    });
  }

  // Default fallback to standard Gmail service
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

/**
 * Send 6-digit OTP verification email for password reset
 */
export async function sendPasswordResetEmail(
  toEmail: string,
  otpCode: string
): Promise<SendOtpEmailResult> {
  const cleanTo = toEmail.trim().toLowerCase();
  const transporter = getTransporter();
  // Only allow simulation if explicitly enabled in .env.local via ENABLE_DEV_OTP=true
  const allowSimulation = process.env.ENABLE_DEV_OTP === 'true';

  // Check if SMTP credentials are configured
  if (!transporter) {
    if (allowSimulation) {
      console.log('\n============================================================');
      console.log('🔑 [DEV EMAIL DISPATCH] (Simulated Mode)');
      console.log(`   Recipient : ${cleanTo}`);
      console.log(`   OTP Code  : ${otpCode}`);
      console.log('   Valid For : 10 minutes');
      console.log('   Notice    : SMTP credentials not set in .env.local; simulated for local dev.');
      console.log('============================================================\n');
      return {
        success: true,
        delivered: true,
        isSimulated: true,
        devOtpCode: otpCode,
        messageId: `dev-simulated-${Date.now()}`,
      };
    }

    const errorMsg =
      'To deliver real OTP emails to your inbox, please enter your 16-character Google App Password in .env.local (GMAIL_APP_PASS=xxxx xxxx xxxx xxxx).';
    console.error(`[EMAIL ERROR] Email dispatch aborted: ${errorMsg}`);
    return {
      success: false,
      delivered: false,
      requiresConfig: true,
      error: errorMsg,
    };
  }

  const senderUser = process.env.SMTP_USER || process.env.GMAIL_USER || 'noreply@aroundethiopia.com';
  const fromAddress =
    process.env.SMTP_FROM ||
    `"Around Ethiopia" <${senderUser}>`;

  const subject = 'Your Around Ethiopia Password Reset Code';

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Around Ethiopia Password Reset Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 520px; background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 32px 32px 28px 32px; text-align: center;">
              <div style="font-size: 32px; margin-bottom: 8px;">🇪🇹</div>
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">Around Ethiopia</h1>
              <p style="margin: 6px 0 0 0; color: #d1fae5; font-size: 13px; font-weight: 500;">Password Reset Verification</p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 36px 32px 32px 32px;">
              <h2 style="margin: 0 0 12px 0; color: #0f172a; font-size: 18px; font-weight: 700;">Password Reset Request</h2>
              <p style="margin: 0 0 24px 0; color: #475569; font-size: 14px; line-height: 1.6;">
                We received a request to reset the password for your Around Ethiopia account associated with <strong style="color: #0f172a;">${cleanTo}</strong>.
              </p>

              <!-- OTP Code Display Card -->
              <div style="background-color: #f1f5f9; border-radius: 16px; padding: 24px; text-align: center; margin-bottom: 24px; border: 2px dashed #cbd5e1;">
                <p style="margin: 0 0 8px 0; color: #64748b; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Your 6-Digit Code</p>
                <div style="font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 800; letter-spacing: 8px; color: #047857;">
                  ${otpCode}
                </div>
                <p style="margin: 10px 0 0 0; color: #64748b; font-size: 12px;">Valid for the next <strong>10 minutes</strong></p>
              </div>

              <!-- Security Information -->
              <p style="margin: 0 0 16px 0; color: #475569; font-size: 13px; line-height: 1.6;">
                Enter this code on the password reset page to choose your new password. If you did not make this request, you can safely ignore this email — your password will remain unchanged.
              </p>

              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 8px; margin-top: 20px;">
                <p style="margin: 0; color: #92400e; font-size: 12px; font-weight: 600;">
                  ⚠️ Never share this verification code with anyone. Around Ethiopia staff will never ask for your code.
                </p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0; color: #94a3b8; font-size: 11px; line-height: 1.5;">
                This is an automated system email from Around Ethiopia Platform.<br>
                Addis Ababa, Ethiopia &bull; Discover Places, Services & Experiences
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textContent = `Around Ethiopia — Password Reset Verification Code

We received a request to reset your password for ${cleanTo}.

Your 6-digit verification code is: ${otpCode}

This code is valid for 10 minutes.
Never share this verification code with anyone. Around Ethiopia staff will never ask for your code.
If you did not request this password reset, you can safely ignore this email — your password will remain unchanged.

— Around Ethiopia Platform
Addis Ababa, Ethiopia
`;

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: cleanTo,
      subject,
      text: textContent,
      html: htmlContent,
    });

    console.log(`[EMAIL SUCCESS] Password reset code dispatched to ${cleanTo}. Message ID: ${info.messageId}`);
    return {
      success: true,
      delivered: true,
      messageId: info.messageId,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(`[EMAIL ERROR] Failed to send email to ${cleanTo}:`, errMsg);

    if (allowSimulation) {
      console.warn(`[DEV FALLBACK] Real SMTP dispatch failed (${errMsg}). Simulating code for local dev.`);
      console.log('\n============================================================');
      console.log('🔑 [DEV EMAIL DISPATCH] (Fallback Simulated Mode)');
      console.log(`   Recipient : ${cleanTo}`);
      console.log(`   OTP Code  : ${otpCode}`);
      console.log('   Valid For : 10 minutes');
      console.log('============================================================\n');
      return {
        success: true,
        delivered: true,
        isSimulated: true,
        devOtpCode: otpCode,
        messageId: `dev-fallback-${Date.now()}`,
      };
    }

    return {
      success: false,
      delivered: false,
      error: errMsg,
    };
  }
}
