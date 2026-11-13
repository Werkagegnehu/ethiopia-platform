// app/api/verifier/businesses/route.ts — Verifier: list pending businesses
import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getCollections, auditLog } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireRole(['VERIFIER', 'ADMIN']);
    const { searchParams } = new URL(req.url);
    const { businesses } = await getCollections();
    const status = (searchParams.get('status') || 'pending') as 'draft' | 'pending' | 'verified' | 'rejected' | 'suspended';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;

    const [items, total] = await Promise.all([
      businesses.find({ status }).sort({ createdAt: 1 }).skip((page - 1) * limit).limit(limit).toArray(),
      businesses.countDocuments({ status }),
    ]);

    return NextResponse.json({
      businesses: items.map((b) => ({ ...b, id: b._id!.toString(), _id: undefined })),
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
    const session = await requireRole(['VERIFIER', 'ADMIN']);
    const body = await req.json();
    const { businessId, decision, notes, checklist } = body;

    if (!businessId) return NextResponse.json({ error: 'businessId required.' }, { status: 400 });
    if (!['approved', 'rejected', 'needs_info'].includes(decision)) {
      return NextResponse.json({ error: 'decision must be approved | rejected | needs_info.' }, { status: 400 });
    }

    const { businesses, verifications } = await getCollections();
    const objId = new ObjectId(businessId);
    const biz = await businesses.findOne({ _id: objId });
    if (!biz) return NextResponse.json({ error: 'Business not found.' }, { status: 404 });

    const now = new Date();
    const newStatus = decision === 'approved' ? 'verified' : decision === 'rejected' ? 'rejected' : 'pending';

    await businesses.updateOne({ _id: objId }, {
      $set: {
        status: newStatus,
        verificationStatus: decision === 'approved' ? 'verified' : 'pending',
        rejectionReason: decision === 'rejected' ? notes : undefined,
        verifiedAt: decision === 'approved' ? now : undefined,
        verifiedBy: decision === 'approved' ? session.id : undefined,
        updatedAt: now,
      },
    });

    // Record verification history
    await verifications.insertOne({
      businessId,
      businessName: biz.name,
      ownerId: biz.ownerId,
      verifierId: session.id,
      verifierName: session.name,
      status: decision as 'approved' | 'rejected' | 'needs_info',
      notes,
      checklist: checklist || {
        nameVerified: false,
        addressVerified: false,
        phoneVerified: false,
        websiteVerified: false,
        mapsVerified: false,
        duplicateChecked: false,
      },
      submittedAt: biz.createdAt,
      reviewedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    await auditLog(session.id, session.email, session.role, 'VERIFICATION_DECISION', 'business', businessId, { decision, notes });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    if (err instanceof Error && err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
