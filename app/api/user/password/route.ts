// app/api/user/password/route.ts — Change password
import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const { oldPassword, newPassword } = await req.json();

    if (!oldPassword || !newPassword) return NextResponse.json({ error: 'Both current and new password required.' }, { status: 400 });
    if (newPassword.length < 8) return NextResponse.json({ error: 'New password must be at least 8 characters.' }, { status: 400 });

    const { users } = await getCollections();
    const user = await users.findOne({ _id: new ObjectId(session.id) });
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 });

    const valid = await verifyPassword(oldPassword, user.passwordHash);
    if (!valid) return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });

    const newHash = await hashPassword(newPassword);
    await users.updateOne({ _id: new ObjectId(session.id) }, { $set: { passwordHash: newHash, updatedAt: new Date() } });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
