// app/api/auth/reset-password/route.ts
// Secure endpoint to complete password reset, hash password, and invalidate OTP.

import { NextRequest, NextResponse } from 'next/server';
import { completePasswordReset } from '@/lib/otpStore';
import { auditLog } from '@/lib/db-models';
import { SESSION_COOKIE } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || '').trim().toLowerCase();
    const otp = (body.otp || '').trim();
    const newPassword = (body.newPassword || '').trim();
    const confirmPassword = (body.confirmPassword || '').trim();

    // 1. Validation
    if (!email || !otp || !newPassword) {
      return NextResponse.json(
        { error: 'Email, verification code, and new password are required.' },
        { status: 400 }
      );
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: 'Passwords do not match. Please re-enter your password.' },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: 'New password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    // 2. Perform password update and OTP invalidation in database
    const resetResult = await completePasswordReset(email, otp, newPassword);

    if (!resetResult.success) {
      return NextResponse.json(
        { error: resetResult.error || 'Failed to update password.' },
        { status: 400 }
      );
    }

    // 3. Audit log
    try {
      await auditLog('system', email, 'USER', 'PASSWORD_RESET_COMPLETED');
    } catch {
      // non-critical
    }

    const res = NextResponse.json({
      success: true,
      message: 'Your password has been successfully reset. You can now log in with your new password.',
    });

    // 4. Invalidate existing session cookie if present
    res.cookies.set(SESSION_COOKIE, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    return res;
  } catch (err) {
    console.error('[Reset Password Error]', err instanceof Error ? err.message : String(err));
    return NextResponse.json(
      { error: 'Failed to complete password reset. Please try again.' },
      { status: 500 }
    );
  }
}
