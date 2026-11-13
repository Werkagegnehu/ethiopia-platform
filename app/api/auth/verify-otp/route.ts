// app/api/auth/verify-otp/route.ts
// Validates 6-digit verification OTP against secure hash with attempt limiting.

import { NextRequest, NextResponse } from 'next/server';
import { verifyPasswordResetOtp } from '@/lib/otpStore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || '').trim().toLowerCase();
    const otp = (body.otp || '').trim();

    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email and 6-digit verification code are required.' },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: 'Verification code must be exactly 6 digits.' },
        { status: 400 }
      );
    }

    const verificationResult = await verifyPasswordResetOtp(email, otp);

    if (!verificationResult.success) {
      return NextResponse.json(
        { error: verificationResult.error || 'Invalid or expired verification code.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Verification code confirmed. You may now choose your new password.',
      email,
    });
  } catch (err) {
    console.error('[Verify OTP Error]', err instanceof Error ? err.message : String(err));
    return NextResponse.json(
      { error: 'Failed to verify code. Please try again.' },
      { status: 500 }
    );
  }
}
