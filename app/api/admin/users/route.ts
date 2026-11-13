// app/api/admin/users/route.ts — Admin user management
import { NextRequest, NextResponse } from 'next/server';
import { requireRole, hashPassword, type UserRole } from '@/lib/auth';
import { getCollections, auditLog } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireRole(['ADMIN']);
    const { searchParams } = new URL(req.url);
    const { users } = await getCollections();

    const page = parseInt(searchParams.get('page') || '1');
    const limit = 25;
    const q = searchParams.get('q');
    const role = searchParams.get('role');

    const filter: Record<string, unknown> = {};
    if (q) filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ];
    if (role) filter.role = role;

    const [items, total] = await Promise.all([
      users.find(filter, { projection: { passwordHash: 0 } })
        .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      users.countDocuments(filter),
    ]);

    return NextResponse.json({
      users: items.map((u) => ({ ...u, id: u._id!.toString(), _id: undefined })),
      total,
      page,
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    if (err instanceof Error && err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireRole(['ADMIN']);
    const body = await req.json();
    const { userId, role, isSuspended, name } = body;

    if (!userId) return NextResponse.json({ error: 'userId required.' }, { status: 400 });

    const { users } = await getCollections();
    const targetUser = await users.findOne({ _id: new ObjectId(userId) });
    if (!targetUser) return NextResponse.json({ error: 'User not found.' }, { status: 404 });

    // Protect the last active admin from being demoted
    if (targetUser.role === 'ADMIN' && role && role !== 'ADMIN') {
      const adminCount = await users.countDocuments({ role: 'ADMIN', isSuspended: false });
      if (adminCount <= 1) {
        return NextResponse.json({ error: 'Cannot remove the last active administrator.' }, { status: 400 });
      }
    }

    const VALID_ROLES: UserRole[] = ['USER', 'BUSINESS', 'VERIFIER', 'SUPPORT', 'ADMIN'];
    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (role !== undefined && VALID_ROLES.includes(role)) update.role = role;
    if (isSuspended !== undefined) update.isSuspended = Boolean(isSuspended);
    if (name) update.name = name.trim();

    await users.updateOne({ _id: new ObjectId(userId) }, { $set: update });
    await auditLog(session.id, session.email, session.role, 'ADMIN_UPDATE_USER', 'user', userId, { update });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    if (err instanceof Error && err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
