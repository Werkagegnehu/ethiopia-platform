// app/api/business/applications/route.ts — Job Seeker Candidate Applications API
// Enables HR Experts to review candidates, shortlist, hire, or reject with a specific reason
import { NextRequest, NextResponse } from 'next/server';
import { requireSession, getSession } from '@/lib/auth';
import { getCollections, auditLog, type JobApplicationDoc } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');
    const vacancyId = searchParams.get('vacancyId');

    const { jobApplications } = await getCollections();
    const query: Record<string, unknown> = {};

    if (businessId) {
      query.businessId = businessId;
    } else if (session.role === 'BUSINESS') {
      // Find businesses owned by this session
      const { businesses } = await getCollections();
      const myBizs = await businesses.find({ ownerId: session.id }).toArray();
      const ids = myBizs.map((b) => b._id.toString());
      query.businessId = { $in: ids };
    }

    if (vacancyId) {
      query.vacancyId = vacancyId;
    }

    const applications = await jobApplications.find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      applications: applications.map((a) => ({ ...a, id: a._id.toString(), _id: a._id.toString() })),
    });
  } catch (err) {
    console.error('[Applications GET Error]', err);
    return NextResponse.json({ error: 'Failed to load candidate applications.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const body = await req.json();
    const {
      vacancyId,
      candidateName,
      candidateEmail,
      candidatePhone,
      candidateCity,
      experienceYears,
      coverLetter,
      resumeUrl,
    } = body;

    if (!vacancyId || !candidateName || !candidateEmail) {
      return NextResponse.json({ error: 'Vacancy ID, full name, and email address are required.' }, { status: 400 });
    }

    const { vacancies, businesses, jobApplications, notifications } = await getCollections();
    const vacancy = await vacancies.findOne({ _id: new ObjectId(vacancyId) });
    if (!vacancy) {
      return NextResponse.json({ error: 'Job vacancy not found or closed.' }, { status: 404 });
    }

    const now = new Date();
    const newApplication: JobApplicationDoc = {
      vacancyId,
      vacancyTitle: vacancy.title,
      businessId: vacancy.businessId,
      businessName: vacancy.businessName,
      candidateId: session?.id || 'guest_' + Math.random().toString(36).substring(2, 8),
      candidateName: candidateName.trim(),
      candidateEmail: candidateEmail.trim().toLowerCase(),
      candidatePhone: candidatePhone?.trim(),
      candidateCity: candidateCity?.trim() || 'Addis Ababa',
      experienceYears: experienceYears ? parseInt(experienceYears, 10) : undefined,
      coverLetter: coverLetter?.trim(),
      resumeUrl: resumeUrl?.trim(),
      status: 'applied',
      createdAt: now,
      updatedAt: now,
    };

    const res = await jobApplications.insertOne(newApplication);
    const appId = res.insertedId.toString();

    // Increment vacancy applications count
    await vacancies.updateOne({ _id: new ObjectId(vacancyId) }, { $inc: { applicationsCount: 1 } });

    // 1. Notify Company HR Expert & Owner
    await notifications.insertOne({
      userId: vacancy.ownerId,
      title: '💼 New Candidate Application Received',
      message: `${candidateName} applied for "${vacancy.title}". Experience: ${experienceYears || '1+'} yrs. Candidate is ready for HR Expert review.`,
      type: 'CANDIDATE',
      relatedId: appId,
      isRead: false,
      createdAt: now,
    });

    // 2. Notify Candidate if logged in
    if (session?.id) {
      await notifications.insertOne({
        userId: session.id,
        title: 'Application Submitted Successfully',
        message: `Your application for "${vacancy.title}" at ${vacancy.businessName} has been received by the corporate HR team.`,
        type: 'info',
        relatedId: appId,
        isRead: false,
        createdAt: now,
      });
    }

    return NextResponse.json({
      success: true,
      applicationId: appId,
      message: 'Application submitted successfully to corporate HR.',
    }, { status: 201 });
  } catch (err) {
    console.error('[Applications POST Error]', err);
    return NextResponse.json({ error: 'Failed to submit application.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { applicationId, status, rejectionReason, reviewerName } = body;

    if (!applicationId || !status) {
      return NextResponse.json({ error: 'Application ID and status are required.' }, { status: 400 });
    }

    const { jobApplications, notifications, users } = await getCollections();
    const objId = new ObjectId(applicationId);
    const app = await jobApplications.findOne({ _id: objId });
    if (!app) {
      return NextResponse.json({ error: 'Application record not found.' }, { status: 404 });
    }

    const now = new Date();
    const update: Record<string, unknown> = {
      status,
      updatedAt: now,
    };

    if (status === 'rejected') {
      const reasonText = rejectionReason || 'Candidate qualifications did not match current position criteria.';
      update.rejectionReason = reasonText;

      // Find candidate user if registered
      const candidateUser = await users.findOne({ email: app.candidateEmail });
      if (candidateUser) {
        await notifications.insertOne({
          userId: candidateUser._id.toString(),
          title: `Application Status: ${app.vacancyTitle}`,
          message: `Your application for "${app.vacancyTitle}" at ${app.businessName} was not accepted. Reason: ${reasonText}`,
          type: 'warning',
          relatedId: applicationId,
          isRead: false,
          createdAt: now,
        });
      }

      // Notify Business HR
      await notifications.insertOne({
        userId: session.id,
        title: 'Candidate Rejection Dispatched',
        message: `Candidate ${app.candidateName} for "${app.vacancyTitle}" was rejected. Reason: ${reasonText}`,
        type: 'info',
        relatedId: applicationId,
        isRead: false,
        createdAt: now,
      });
    } else if (status === 'shortlisted') {
      update.reviewedByExpertName = reviewerName || session.name;

      const candidateUser = await users.findOne({ email: app.candidateEmail });
      if (candidateUser) {
        await notifications.insertOne({
          userId: candidateUser._id.toString(),
          title: `🎉 Shortlisted: ${app.vacancyTitle}`,
          message: `Congratulations ${app.candidateName}! You have been shortlisted by the HR team for "${app.vacancyTitle}" at ${app.businessName}. We will contact you for an interview.`,
          type: 'success',
          relatedId: applicationId,
          isRead: false,
          createdAt: now,
        });
      }
    } else if (status === 'hired') {
      update.hiredByManagerName = reviewerName || session.name;

      const candidateUser = await users.findOne({ email: app.candidateEmail });
      if (candidateUser) {
        await notifications.insertOne({
          userId: candidateUser._id.toString(),
          title: `🎊 Job Offer Extended: ${app.vacancyTitle}`,
          message: `Congratulations ${app.candidateName}! ${app.businessName} has approved your application and extended an official offer for "${app.vacancyTitle}".`,
          type: 'success',
          relatedId: applicationId,
          isRead: false,
          createdAt: now,
        });
      }
    }

    await jobApplications.updateOne({ _id: objId }, { $set: update });

    return NextResponse.json({ success: true, status });
  } catch (err) {
    console.error('[Applications PATCH Error]', err);
    return NextResponse.json({ error: 'Failed to update application.' }, { status: 500 });
  }
}
