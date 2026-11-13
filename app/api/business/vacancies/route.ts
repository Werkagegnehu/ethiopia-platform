// app/api/business/vacancies/route.ts — Job Vacancy Management & Approval Pipeline
import { NextRequest, NextResponse } from 'next/server';
import { getSession, requireSession } from '@/lib/auth';
import { getCollections, auditLog, type JobVacancyDoc } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');
    const status = searchParams.get('status');
    const { vacancies } = await getCollections();
    const session = await getSession();

    const query: Record<string, unknown> = {};

    if (businessId) {
      query.businessId = businessId;
    } else if (session?.role === 'BUSINESS') {
      query.ownerId = session.id;
    }

    if (status) {
      query.status = status;
    } else if (!session || session.role === 'USER') {
      // Public visitors only see active/approved vacancies
      query.status = 'active';
    }

    const list = await vacancies.find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      vacancies: list.map((v) => ({ ...v, id: v._id!.toString(), _id: v._id!.toString() })),
    });
  } catch (err) {
    console.error('[Vacancies GET Error]', err);
    return NextResponse.json({ error: 'Failed to load vacancies.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    if (!['BUSINESS', 'ADMIN'].includes(session.role)) {
      return NextResponse.json({ error: 'Only registered businesses or administrators can post vacancies.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      businessId,
      businessName,
      branchId,
      branchName,
      title,
      department,
      employmentType,
      location,
      cityName,
      salaryRange,
      experienceLevel,
      deadline,
      description,
      requirements,
      responsibilities,
      contactEmail,
      contactPhone,
    } = body;

    if (!title || !department) {
      return NextResponse.json({ error: 'Job title and department are required.' }, { status: 400 });
    }

    const resolvedLocation = (location || branchName || cityName || 'Addis Ababa').trim();
    const resolvedDescription = (description || `${title} position in ${department}`).trim();

    const { vacancies, notifications, users, businesses } = await getCollections();

    // Verify business ownership
    let resolvedBizName = businessName;
    if (session.role === 'BUSINESS') {
      const biz = await businesses.findOne({ _id: new ObjectId(businessId), ownerId: session.id });
      if (!biz) {
        return NextResponse.json({ error: 'Business listing not found or unauthorized.' }, { status: 404 });
      }
      resolvedBizName = biz.name;
    }

    const now = new Date();
    const deadlineDate = deadline ? new Date(deadline) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const newVacancy: JobVacancyDoc = {
      businessId: businessId || '',
      businessName: resolvedBizName || 'Registered Enterprise',
      branchId: branchId || undefined,
      branchName: branchName || undefined,
      ownerId: session.id,
      title: title.trim(),
      department: department.trim(),
      employmentType: employmentType || 'full-time',
      location: resolvedLocation,
      cityName: cityName || 'Addis Ababa',
      salaryRange: salaryRange || 'Negotiable (ETB)',
      experienceLevel: experienceLevel || 'Mid Level (2+ years)',
      deadline: deadlineDate,
      description: resolvedDescription,
      requirements: Array.isArray(requirements) ? requirements : (requirements || '').split('\n').filter(Boolean),
      responsibilities: Array.isArray(responsibilities) ? responsibilities : (responsibilities || '').split('\n').filter(Boolean),
      contactEmail: (contactEmail || session.email).trim().toLowerCase(),
      contactPhone: contactPhone || '',
      // All business-posted jobs require administrative approval
      status: session.role === 'ADMIN' ? 'active' : 'pending',
      approvedByAdminId: session.role === 'ADMIN' ? session.id : undefined,
      approvedAt: session.role === 'ADMIN' ? now : undefined,
      applicationsCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    const result = await vacancies.insertOne(newVacancy);
    const vacancyId = result.insertedId.toString();

    // 1. Notify System Administrators about pending vacancy approval
    const admins = await users.find({ role: 'ADMIN' }, { projection: { _id: 1 } }).toArray();
    for (const admin of admins) {
      await notifications.insertOne({
        userId: admin._id!.toString(),
        title: 'New Vacancy Approval Required',
        message: `${resolvedBizName} posted "${title}" (${department}). Pending review before publishing.`,
        type: 'verification',
        relatedId: vacancyId,
        isRead: false,
        createdAt: now,
      });
    }

    // 2. Notify the Business Owner / Department Head
    await notifications.insertOne({
      userId: session.id,
      title: 'Vacancy Submitted for Verification',
      message: `Your job posting "${title}" was submitted to System Administration for approval.`,
      type: 'info',
      relatedId: vacancyId,
      isRead: false,
      createdAt: now,
    });

    await auditLog(session.id, session.email, session.role, 'POST_VACANCY', 'vacancy', vacancyId, {
      title,
      businessName: resolvedBizName,
    });

    return NextResponse.json({
      success: true,
      vacancyId,
      vacancy: { ...newVacancy, id: vacancyId, _id: vacancyId },
      status: newVacancy.status,
      message: session.role === 'ADMIN'
        ? 'Job vacancy published successfully.'
        : 'Job vacancy submitted! System Admin will review and verify it shortly.',
    }, { status: 201 });
  } catch (err) {
    console.error('[Vacancies POST Error]', err);
    return NextResponse.json({ error: 'Failed to create vacancy.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const id = body.id || body.vacancyId;
    const status = body.status;
    const rejectionReason = body.rejectionReason || body.adminNotes;

    if (!id) return NextResponse.json({ error: 'Vacancy ID required.' }, { status: 400 });

    const { vacancies, notifications } = await getCollections();
    const vacancy = await vacancies.findOne({ _id: new ObjectId(id) });
    if (!vacancy) return NextResponse.json({ error: 'Vacancy not found.' }, { status: 404 });

    const isOwner = vacancy.ownerId === session.id;
    const isAdmin = session.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const update: Record<string, unknown> = { updatedAt: new Date() };

    // System admin approving / rejecting
    if (isAdmin && status) {
      update.status = status;
      if (status === 'active') {
        update.approvedByAdminId = session.id;
        update.approvedAt = new Date();
        update.rejectionReason = undefined;

        // 1. Notify Business Owner & Department Head
        await notifications.insertOne({
          userId: vacancy.ownerId,
          title: '🎉 Vacancy Approved & Published Live!',
          message: `Your job posting "${vacancy.title}" for ${vacancy.businessName} was verified by the System Administrator and is now live across Around Ethiopia.`,
          type: 'success',
          relatedId: id,
          isRead: false,
          createdAt: new Date(),
        });

        // 2. Notify Admin
        await notifications.insertOne({
          userId: session.id,
          title: '✅ Vacancy Published Live',
          message: `You approved and published "${vacancy.title}" for ${vacancy.businessName}. It is now discoverable by job seekers.`,
          type: 'info',
          relatedId: id,
          isRead: false,
          createdAt: new Date(),
        });
      } else if (status === 'rejected') {
        const reasonText = rejectionReason || 'Does not meet platform labor standards or documentation guidelines.';
        update.rejectionReason = reasonText;
        update.adminNotes = reasonText;

        // 1. Notify Business Owner & Department Head with specific reason
        await notifications.insertOne({
          userId: vacancy.ownerId,
          title: '⚠️ Job Vacancy Requires Revision',
          message: `Your job posting "${vacancy.title}" for ${vacancy.businessName} was not approved. Reason: ${reasonText}. Please update the vacancy details and resubmit.`,
          type: 'warning',
          relatedId: id,
          isRead: false,
          createdAt: new Date(),
        });

        // 2. Notify Admin
        await notifications.insertOne({
          userId: session.id,
          title: 'Vacancy Revision Notice Dispatched',
          message: `Revision feedback sent to ${vacancy.businessName} for "${vacancy.title}". Reason: ${reasonText}`,
          type: 'info',
          relatedId: id,
          isRead: false,
          createdAt: new Date(),
        });
      }
    } else if (isOwner && ['draft', 'closed'].includes(status)) {
      update.status = status;
    }

    await vacancies.updateOne({ _id: new ObjectId(id) }, { $set: update });

    return NextResponse.json({ success: true, status: update.status || vacancy.status });
  } catch (err) {
    console.error('[Vacancies PATCH Error]', err);
    return NextResponse.json({ error: 'Failed to update vacancy.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required.' }, { status: 400 });

    const { vacancies } = await getCollections();
    const vacancy = await vacancies.findOne({ _id: new ObjectId(id) });
    if (!vacancy) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

    if (vacancy.ownerId !== session.id && session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    await vacancies.deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[Vacancies DELETE Error]', err);
    return NextResponse.json({ error: 'Failed to delete vacancy.' }, { status: 500 });
  }
}
