// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { signJWT, verifyPassword, SESSION_COOKIE, type UserRole } from '@/lib/auth';
import { getCollections, auditLog } from '@/lib/db-models';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || '').trim().toLowerCase();
    const password = (body.password || '').trim();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const { users } = await getCollections();
    const user = await users.findOne({ email });

    if (!user) {
      // Constant-time response to prevent user enumeration
      await new Promise((r) => setTimeout(r, 200));
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (user.isSuspended) {
      return NextResponse.json({ error: 'This account has been suspended. Please contact support.' }, { status: 403 });
    }

    const passwordValid = await verifyPassword(password, user.passwordHash);
    if (!passwordValid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    // Update last login
    await users.updateOne({ email }, { $set: { lastLoginAt: new Date(), updatedAt: new Date() } });

    const userId = user._id!.toString();
    const token = await signJWT({
      sub: userId,
      email: user.email,
      role: user.role as UserRole,
      name: user.name,
    });

    await auditLog(userId, user.email, user.role as UserRole, 'LOGIN');

    const res = NextResponse.json({
      success: true,
      user: {
        id: userId,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        city: user.city,
        favoritePlaces: user.favoritePlaces || [],
      },
    });

    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return res;
  } catch (err) {
    console.error('[Auth Login Error]', err);
    return NextResponse.json({ error: 'Service unavailable. Please try again later.' }, { status: 503 });
  }
}
