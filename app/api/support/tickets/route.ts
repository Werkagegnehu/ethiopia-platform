// app/api/support/tickets/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireSession, requireRole } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const { tickets } = await getCollections();

    // Support/Admin can see all tickets, users see only their own
    const isStaff = ['SUPPORT', 'ADMIN'].includes(session.role);
    const filter: Record<string, unknown> = isStaff ? {} : { userId: session.id };

    const status = searchParams.get('status');
    if (status) filter.status = status;

    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;

    const [items, total] = await Promise.all([
      tickets.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      tickets.countDocuments(filter),
    ]);

    return NextResponse.json({
      tickets: items.map((t) => ({ ...t, id: t._id!.toString(), _id: undefined })),
      total,
      page,
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { subject, message, category } = body;

    if (!subject?.trim()) return NextResponse.json({ error: 'Subject required.' }, { status: 400 });
    if (!message?.trim()) return NextResponse.json({ error: 'Message required.' }, { status: 400 });

    const { tickets } = await getCollections();
    const now = new Date();
    const result = await tickets.insertOne({
      userId: session.id,
      userName: session.name,
      userEmail: session.email,
      subject: subject.trim(),
      message: message.trim(),
      category: category || 'general',
      status: 'open',
      priority: 'medium',
      responses: [],
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, id: result.insertedId.toString() }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireRole(['SUPPORT', 'ADMIN']);
    const body = await req.json();
    const { id, status, priority, response } = body;
    if (!id) return NextResponse.json({ error: 'Ticket ID required.' }, { status: 400 });

    const { tickets } = await getCollections();
    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (status) update.status = status;
    if (priority) update.priority = priority;

    const push: Record<string, unknown> = {};
    if (response) {
      push.responses = {
        agentId: session.id,
        agentName: session.name,
        message: response.trim(),
        createdAt: new Date(),
      };
    }

    await tickets.updateOne(
      { _id: new ObjectId(id) },
      { $set: update, ...(response ? { $push: push } : {}) }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    if (err instanceof Error && err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Insufficient permissions.' }, { status: 403 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
