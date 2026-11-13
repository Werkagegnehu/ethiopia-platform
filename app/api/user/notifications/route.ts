// app/api/user/notifications/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const session = await requireSession();
    const { notifications } = await getCollections();
    const list = await notifications
      .find({ userId: session.id })
      .sort({ createdAt: -1 })
      .limit(30)
      .toArray();
    return NextResponse.json({ notifications: list.map((n) => ({ ...n, id: n._id!.toString(), _id: undefined })) });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const { ids, all } = await req.json();
    const { notifications } = await getCollections();
    if (all) {
      await notifications.updateMany({ userId: session.id }, { $set: { isRead: true } });
    } else if (Array.isArray(ids)) {
      await notifications.updateMany(
        { _id: { $in: ids.map((id: string) => new ObjectId(id)) }, userId: session.id },
        { $set: { isRead: true } }
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
