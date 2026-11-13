// app/api/auth/me/route.ts — Returns current session user (server-verified)
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Fetch fresh user data from DB
    const { users } = await getCollections();
    const user = await users.findOne({ _id: new ObjectId(session.id) });
    if (!user || user.isSuspended) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    return NextResponse.json({
      user: {
        id: user._id!.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        city: user.city,
        favoritePlaces: user.favoritePlaces || [],
      },
    });
  } catch (err) {
    console.error('[Auth Me Error]', err);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
