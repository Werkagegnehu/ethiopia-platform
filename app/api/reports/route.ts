// app/api/reports/route.ts — Moderation & user reports API
import { NextRequest, NextResponse } from 'next/server';
import { requireSession, requireRole } from '@/lib/auth';
import { getCollections, auditLog } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireRole(['SUPPORT', 'ADMIN']);
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const targetType = searchParams.get('targetType');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;

    const { reports } = await getCollections();
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (targetType) filter.targetType = targetType;

    const [items, total] = await Promise.all([
      reports.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      reports.countDocuments(filter),
    ]);

    return NextResponse.json({
      reports: items.map((r) => ({ ...r, id: r._id!.toString(), _id: undefined })),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    if (err instanceof Error && err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { targetType, targetId, reason, details } = body;

    if (!targetType || !['business', 'review', 'user'].includes(targetType)) {
      return NextResponse.json({ error: 'Invalid targetType.' }, { status: 400 });
    }
    if (!targetId) return NextResponse.json({ error: 'targetId is required.' }, { status: 400 });
    if (!reason?.trim()) return NextResponse.json({ error: 'Reason is required.' }, { status: 400 });

    const { reports, reviews } = await getCollections();
    const now = new Date();

    const result = await reports.insertOne({
      reporterId: session.id,
      reporterEmail: session.email,
      targetType,
      targetId,
      reason: reason.trim(),
      details: details?.trim() || undefined,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    // If reporting a review, increment reportCount
    if (targetType === 'review') {
      try {
        await reviews.updateOne({ _id: new ObjectId(targetId) }, { $inc: { reportCount: 1 } });
      } catch {}
    }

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
    const { reportId, status, resolutionNote } = body;

    if (!reportId) return NextResponse.json({ error: 'reportId required.' }, { status: 400 });
    if (!['pending', 'investigating', 'resolved', 'dismissed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    }

    const { reports } = await getCollections();
    const update: Record<string, unknown> = {
      status,
      resolvedBy: session.name,
      updatedAt: new Date(),
    };
    if (resolutionNote !== undefined) update.resolutionNote = resolutionNote.trim();

    await reports.updateOne({ _id: new ObjectId(reportId) }, { $set: update });
    await auditLog(session.id, session.email, session.role, 'MODERATION_REPORT_RESOLVE', 'report', reportId, { status });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    if (err instanceof Error && err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
