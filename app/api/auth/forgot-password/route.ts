// app/api/auth/forgot-password/route.ts
// Secure endpoint to request a 6-digit password reset OTP and deliver it via real SMTP.
// Rejects unauthenticated email delivery and returns honest status.

import { NextRequest, NextResponse } from 'next/server';
import {
  createPasswordResetOtp,
  deletePasswordResetOtp,
  checkOtpRateLimit,
  recordOtpRateLimit,
  clearOtpRateLimit,
} from '@/lib/otpStore';
import { getCollections, auditLog } from '@/lib/db-models';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || '').trim().toLowerCase();

    // 1. Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    // 2. Rate limiting check (cooldown & hourly cap)
    const rateCheck = checkOtpRateLimit(email);
    if (!rateCheck.allowed) {
      return NextResponse.json({ error: rateCheck.error }, { status: 429 });
    }

    // 3. User verification against MongoDB users collection
    const { users } = await getCollections();
    const user = await users.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { error: 'No account registered with this email address. Please check your spelling or register.' },
        { status: 404 }
      );
    }

    if (user.isSuspended) {
      return NextResponse.json(
        { error: 'This account has been suspended. Please contact customer support.' },
        { status: 403 }
      );
    }

    // 4. Generate 6-digit OTP code and store its secure hash in MongoDB
    const userId = user._id ? user._id.toString() : '';
    const otp = await createPasswordResetOtp(email, userId);

    // 5. Attempt email dispatch via nodemailer SMTP (with dev simulation fallback)
    const emailResult = await sendPasswordResetEmail(email, otp);

    // 6. If email was NOT accepted by the SMTP provider or simulated, do NOT report success
    if (!emailResult.delivered) {
      // Invalidate the generated OTP so an un-delivered code cannot linger
      await deletePasswordResetOtp(email);
      clearOtpRateLimit(email);

      return NextResponse.json(
        {
          error:
            emailResult.error ||
            'Could not deliver verification email through SMTP. Please check server email credentials.',
        },
        { status: 503 }
      );
    }

    // Record rate limit now that delivery succeeded
    recordOtpRateLimit(email);

    // 7. Audit log (non-critical)
    try {
      await auditLog(userId, email, user.role || 'USER', 'PASSWORD_RESET_OTP_REQUESTED');
    } catch {
      // non-critical
    }

    // 8. Honest success response
    return NextResponse.json({
      success: true,
      delivered: true,
      isSimulated: !!emailResult.isSimulated,
      devOtp: emailResult.isSimulated ? emailResult.devOtpCode : undefined,
      message: emailResult.isSimulated
        ? `A 6-digit verification code has been generated for ${email}. (Development simulation active)`
        : `A 6-digit verification code has been sent directly to ${email}. Please check your inbox and spam folder.`,
      email,
    });
  } catch (err) {
    console.error('[Forgot Password Error]', err instanceof Error ? err.message : String(err));
    return NextResponse.json(
      { error: 'Failed to process password reset request. Please try again later.' },
      { status: 500 }
    );
  }
}
