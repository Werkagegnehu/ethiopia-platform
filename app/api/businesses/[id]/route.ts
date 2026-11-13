// app/api/businesses/[id]/route.ts — Get/Update/Delete a single business
import { NextRequest, NextResponse } from 'next/server';
import { getSession, requireSession, type UserRole } from '@/lib/auth';
import { getCollections, auditLog } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(_req: NextRequest, ctx: RouteContext<'/api/businesses/[id]'>) {
  try {
    const { id } = await ctx.params;
    const { businesses } = await getCollections();
    const session = await getSession();
    const objId = new ObjectId(id);
    const biz = await businesses.findOne({ _id: objId });
    if (!biz) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

    // Non-verified business is only accessible to owner/admin/verifier
    if (biz.status !== 'verified') {
      if (!session) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
      const isOwner = biz.ownerId === session.id;
      const isStaff = ['ADMIN', 'VERIFIER', 'SUPPORT'].includes(session.role);
      if (!isOwner && !isStaff) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
    } else {
      // Increment view count (fire-and-forget)
      businesses.updateOne({ _id: objId }, { $inc: { viewCount: 1 } }).catch(() => {});
    }

    return NextResponse.json({ business: { ...biz, id: biz._id!.toString(), _id: undefined } });
  } catch (err) {
    console.error('[Business GET]', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, ctx: RouteContext<'/api/businesses/[id]'>) {
  try {
    const { id } = await ctx.params;
    const session = await requireSession();
    const { businesses } = await getCollections();
    const objId = new ObjectId(id);
    const biz = await businesses.findOne({ _id: objId });

    if (!biz) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

    const isOwner = biz.ownerId === session.id;
    const isAdmin = session.role === 'ADMIN';
    if (!isOwner && !isAdmin) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    const body = await req.json();

    // Fields owners can update
    const allowedFields = [
      'name', 'categoryId', 'categoryName', 'cityName', 'region', 'address',
      'lat', 'lng', 'phone', 'website', 'description', 'shortDescription',
      'coverImage', 'images', 'services', 'facilities', 'openingHours', 'prices',
      'priceIndicator', 'googleMapsUrl', 'sourceName', 'sourceUrl',
      'tinNumber', 'departmentHead', 'officialDocumentsUrl',
    ];

    // Admin can also change status/role fields
    const adminFields = ['status', 'verificationStatus', 'isFeatured', 'isActive', 'rejectionReason'];

    const update: Record<string, unknown> = { updatedAt: new Date() };
    for (const field of allowedFields) {
      if (body[field] !== undefined) update[field] = body[field];
    }

    if (body.submitForVerification) {
      update.status = 'pending';
      update.verificationStatus = 'pending';
    }

    if (isAdmin) {
      for (const field of adminFields) {
        if (body[field] !== undefined) update[field] = body[field];
      }
    }

    // If owner edits verified business fields, send back for review
    if (isOwner && !isAdmin && biz.status === 'verified') {
      const sensitiveFields = ['name', 'address', 'phone', 'website', 'lat', 'lng', 'tinNumber'];
      const editedSensitive = sensitiveFields.some((f) => body[f] !== undefined);
      if (editedSensitive) {
        update.status = 'pending';
        update.verificationStatus = 'pending';
      }
    }

    await businesses.updateOne({ _id: objId }, { $set: update });
    await auditLog(session.id, session.email, session.role as UserRole, 'BUSINESS_UPDATE', 'business', id, { fields: Object.keys(update) });

    const { notifications, users } = await getCollections();
    const now = new Date();

    // 1. If owner submitted for verification
    if (body.submitForVerification) {
      // Find system admins
      const adminUsers = await users.find({ role: 'ADMIN' }).toArray();
      for (const adm of adminUsers) {
        await notifications.insertOne({
          userId: adm._id.toString(),
          title: '🛡️ Corporate Verification Dossier Submitted',
          message: `${biz.name} has submitted official business registration details and TIN (${body.tinNumber || 'Provided'}) for System Admin verification.`,
          type: 'BUSINESS_APPROVAL',
          relatedId: id,
          isRead: false,
          createdAt: now,
        });
      }

      // Notify Business Owner
      await notifications.insertOne({
        userId: biz.ownerId,
        title: '⏳ Verification Dossier Under Review',
        message: `Your corporate dossier for "${biz.name}" has been submitted to the System Administrator. You will receive a notification once verified.`,
        type: 'SYSTEM',
        relatedId: id,
        isRead: false,
        createdAt: now,
      });
    }

    // 2. If Admin changed status to verified
    if (isAdmin && (update.status === 'verified' || update.verificationStatus === 'verified') && biz.status !== 'verified') {
      // Notify Business Owner & Department Head
      await notifications.insertOne({
        userId: biz.ownerId,
        title: '🛡️ Official Profile Verified & Certified!',
        message: `Congratulations! Your enterprise "${biz.name}" has been officially approved and verified by the System Administrator. Certified badge, public directory priority, and recruitment features are now active.`,
        type: 'SYSTEM',
        relatedId: id,
        isRead: false,
        createdAt: now,
      });

      // Notify Admin
      await notifications.insertOne({
        userId: session.id,
        title: '✅ Enterprise Certified & Verified',
        message: `You approved and granted verified status to "${biz.name}". Badges and full profile are now active.`,
        type: 'verification',
        relatedId: id,
        isRead: false,
        createdAt: now,
      });
    }

    // 3. If Admin rejected / requested revision
    if (isAdmin && (update.status === 'rejected' || update.verificationStatus === 'rejected') && biz.status !== 'rejected') {
      const reasonMsg = body.rejectionReason || 'Please review your registration documents and submit again.';
      // Notify Business Owner & Department Head with specific reason
      await notifications.insertOne({
        userId: biz.ownerId,
        title: '⚠️ Business Profile Requires Revision',
        message: `System Admin requested revisions for "${biz.name}". Reason: ${reasonMsg}. Please update your corporate dossier and resubmit for verification.`,
        type: 'warning',
        relatedId: id,
        isRead: false,
        createdAt: now,
      });

      // Notify Admin
      await notifications.insertOne({
        userId: session.id,
        title: 'Business Revision Notice Dispatched',
        message: `Revision feedback sent to "${biz.name}". Reason: ${reasonMsg}`,
        type: 'info',
        relatedId: id,
        isRead: false,
        createdAt: now,
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    console.error('[Business PATCH]', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<'/api/businesses/[id]'>) {
  try {
    const { id } = await ctx.params;
    const session = await requireSession();
    const { businesses } = await getCollections();
    const biz = await businesses.findOne({ _id: new ObjectId(id) });
    if (!biz) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

    const isOwner = biz.ownerId === session.id;
    const isAdmin = session.role === 'ADMIN';
    if (!isOwner && !isAdmin) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    // Soft delete
    await businesses.updateOne({ _id: new ObjectId(id) }, { $set: { isActive: false, updatedAt: new Date() } });
    await auditLog(session.id, session.email, session.role as UserRole, 'BUSINESS_DELETE', 'business', id);

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
