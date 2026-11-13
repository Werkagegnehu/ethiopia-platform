// app/api/admin/audit-logs/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';

export async function GET(req: NextRequest) {
  try {
    await requireRole(['ADMIN']);
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 25;
    const actorEmail = searchParams.get('actor');
    const action = searchParams.get('action');

    const { auditLogs } = await getCollections();
    const filter: Record<string, unknown> = {};
    if (actorEmail) filter.actorEmail = { $regex: actorEmail, $options: 'i' };
    if (action) filter.action = { $regex: action, $options: 'i' };

    const [items, total] = await Promise.all([
      auditLogs.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      auditLogs.countDocuments(filter),
    ]);

    return NextResponse.json({
      logs: items.map((l) => ({ ...l, id: l._id!.toString(), _id: undefined })),
      total,
      page,
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    if (err instanceof Error && err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
