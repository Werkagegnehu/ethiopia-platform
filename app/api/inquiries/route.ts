// app/api/inquiries/route.ts — Customer inquiries to businesses
import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');
    const { inquiries, businesses } = await getCollections();

    let filter: Record<string, unknown> = {};

    if (session.role === 'BUSINESS' || session.role === 'ADMIN') {
      if (businessId) {
        filter.businessId = businessId;
      } else {
        // Find all businesses owned by this user
        const owned = await businesses.find({ ownerId: session.id }, { projection: { _id: 1 } }).toArray();
        const ownedIds = owned.map((b) => b._id!.toString());
        filter.businessId = { $in: ownedIds };
      }
    } else {
      // Traveler views their own inquiries
      filter.senderId = session.id;
    }

    const items = await inquiries.find(filter).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      inquiries: items.map((i) => ({ ...i, id: i._id!.toString(), _id: undefined })),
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
    const { businessId, message } = body;

    if (!businessId) return NextResponse.json({ error: 'businessId required.' }, { status: 400 });
    if (!message?.trim()) return NextResponse.json({ error: 'Message required.' }, { status: 400 });

    const { inquiries } = await getCollections();
    const now = new Date();

    const result = await inquiries.insertOne({
      businessId,
      senderId: session.id,
      senderName: session.name,
      senderEmail: session.email,
      message: message.trim(),
      isRead: false,
      createdAt: now,
    });

    return NextResponse.json({ success: true, id: result.insertedId.toString() }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { inquiryId, ownerResponse, isRead } = body;

    if (!inquiryId) return NextResponse.json({ error: 'inquiryId required.' }, { status: 400 });

    const { inquiries, businesses } = await getCollections();
    const inquiry = await inquiries.findOne({ _id: new ObjectId(inquiryId) });
    if (!inquiry) return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });

    // Verify ownership
    const biz = await businesses.findOne({ _id: new ObjectId(inquiry.businessId) });
    if (!biz || (biz.ownerId !== session.id && session.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const update: Record<string, unknown> = {};
    if (ownerResponse !== undefined) {
      update.ownerResponse = ownerResponse.trim();
      update.respondedAt = new Date();
      update.isRead = true;
    }
    if (isRead !== undefined) {
      update.isRead = Boolean(isRead);
    }

    await inquiries.updateOne({ _id: new ObjectId(inquiryId) }, { $set: update });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
