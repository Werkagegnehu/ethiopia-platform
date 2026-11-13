// app/api/business/workflow/route.ts — Internal Corporate Governance Pipeline
// Department Head -> Manager Sign-off -> Around Ethiopia System Administration Approval
import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { getCollections, auditLog } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');

    const { businesses, vacancies } = await getCollections();
    const query: Record<string, unknown> = {};

    if (businessId) {
      query._id = new ObjectId(businessId);
    } else if (session.role === 'BUSINESS') {
      query.ownerId = session.id;
    }

    const [bizList, vacList] = await Promise.all([
      businesses.find(query).toArray(),
      vacancies.find(businessId ? { businessId } : { ownerId: session.id }).toArray(),
    ]);

    return NextResponse.json({
      businesses: bizList.map((b) => ({ ...b, id: b._id.toString(), _id: b._id.toString() })),
      vacancies: vacList.map((v) => ({ ...v, id: v._id.toString(), _id: v._id.toString() })),
    });
  } catch (err) {
    console.error('[Workflow GET Error]', err);
    return NextResponse.json({ error: 'Failed to load corporate workflow items.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { type, itemId, departmentHeadName, notes } = body;

    if (!type || !itemId) {
      return NextResponse.json({ error: 'Item type and ID are required.' }, { status: 400 });
    }

    const { businesses, vacancies, notifications, users } = await getCollections();
    const now = new Date();

    if (type === 'business') {
      const objId = new ObjectId(itemId);
      const biz = await businesses.findOne({ _id: objId });
      if (!biz) return NextResponse.json({ error: 'Business profile not found.' }, { status: 404 });

      await businesses.updateOne(
        { _id: objId },
        {
          $set: {
            internalApprovalStatus: 'pending_manager',
            internalDepartmentHeadName: departmentHeadName || session.name,
            updatedAt: now,
          },
        }
      );

      // Notify Company HR Manager & Owner
      await notifications.insertOne({
        userId: biz.ownerId,
        title: '📋 Internal Approval Required: Department Dossier Submitted',
        message: `${departmentHeadName || 'Department Head'} submitted new establishment details for "${biz.name}". Please review and grant manager sign-off before submission to Around Ethiopia System Admin.`,
        type: 'MANAGER_APPROVAL',
        relatedId: itemId,
        isRead: false,
        createdAt: now,
      });

      return NextResponse.json({ success: true, message: 'Dossier submitted to HR Manager for internal sign-off.' });
    }

    if (type === 'vacancy') {
      const objId = new ObjectId(itemId);
      const vac = await vacancies.findOne({ _id: objId });
      if (!vac) return NextResponse.json({ error: 'Vacancy not found.' }, { status: 404 });

      await vacancies.updateOne(
        { _id: objId },
        {
          $set: {
            internalApprovalStatus: 'pending_manager',
            internalDepartmentHeadName: departmentHeadName || session.name,
            updatedAt: now,
          },
        }
      );

      // Notify HR Manager & Owner
      await notifications.insertOne({
        userId: vac.ownerId,
        title: '📋 Internal Approval Required: Department Vacancy Proposed',
        message: `${departmentHeadName || 'Department Head'} drafted vacancy "${vac.title}" (${vac.department}). Review and approve internally before it is sent to Around Ethiopia Admin.`,
        type: 'MANAGER_APPROVAL',
        relatedId: itemId,
        isRead: false,
        createdAt: now,
      });

      return NextResponse.json({ success: true, message: 'Vacancy submitted to HR Manager for internal sign-off.' });
    }

    return NextResponse.json({ error: 'Invalid workflow item type.' }, { status: 400 });
  } catch (err) {
    console.error('[Workflow POST Error]', err);
    return NextResponse.json({ error: 'Failed to submit workflow item.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { type, itemId, action, managerName, rejectionReason } = body;

    if (!type || !itemId || !action) {
      return NextResponse.json({ error: 'Type, itemId, and action (approve | reject) are required.' }, { status: 400 });
    }

    const { businesses, vacancies, notifications, users } = await getCollections();
    const now = new Date();

    if (type === 'business') {
      const objId = new ObjectId(itemId);
      const biz = await businesses.findOne({ _id: objId });
      if (!biz) return NextResponse.json({ error: 'Business not found.' }, { status: 404 });

      if (action === 'approve') {
        // Manager approves internally -> Forward to Around Ethiopia System Administration
        await businesses.updateOne(
          { _id: objId },
          {
            $set: {
              internalApprovalStatus: 'manager_approved',
              internalManagerName: managerName || session.name,
              internalRejectionReason: undefined,
              status: 'pending',
              verificationStatus: 'pending',
              updatedAt: now,
            },
          }
        );

        // 1. Notify Department Head that Manager Approved
        await notifications.insertOne({
          userId: biz.ownerId,
          title: '✅ Manager Approved: Forwarded to System Admin',
          message: `HR Manager (${managerName || session.name}) approved the establishment registration for "${biz.name}". It has been submitted to Around Ethiopia System Administration for official verification.`,
          type: 'SYSTEM',
          relatedId: itemId,
          isRead: false,
          createdAt: now,
        });

        // 2. Notify Around Ethiopia System Admin
        const admins = await users.find({ role: 'ADMIN' }).toArray();
        for (const adm of admins) {
          await notifications.insertOne({
            userId: adm._id.toString(),
            title: '🛡️ Manager-Endorsed Registration Awaiting Platform Verification',
            message: `HR Manager endorsed "${biz.name}" (${biz.cityName}). Ready for final System Admin verification and entry into Around Ethiopia.`,
            type: 'BUSINESS_APPROVAL',
            relatedId: itemId,
            isRead: false,
            createdAt: now,
          });
        }

        return NextResponse.json({ success: true, message: 'Manager sign-off granted. Forwarded to Around Ethiopia Admin.' });
      } else if (action === 'reject') {
        // Manager rejects internally with specific reason
        const reason = rejectionReason || 'Manager requested revisions before administrative submission.';
        await businesses.updateOne(
          { _id: objId },
          {
            $set: {
              internalApprovalStatus: 'manager_rejected',
              internalManagerName: managerName || session.name,
              internalRejectionReason: reason,
              updatedAt: now,
            },
          }
        );

        // Notify Department Head with Manager's Reason
        await notifications.insertOne({
          userId: biz.ownerId,
          title: '⚠️ Internal Revision Requested by HR Manager',
          message: `HR Manager (${managerName || session.name}) requested changes for "${biz.name}". Internal Reason: ${reason}. Please update and resubmit.`,
          type: 'warning',
          relatedId: itemId,
          isRead: false,
          createdAt: now,
        });

        return NextResponse.json({ success: true, message: 'Internal rejection feedback dispatched to Department Head.' });
      }
    }

    if (type === 'vacancy') {
      const objId = new ObjectId(itemId);
      const vac = await vacancies.findOne({ _id: objId });
      if (!vac) return NextResponse.json({ error: 'Vacancy not found.' }, { status: 404 });

      if (action === 'approve') {
        // Manager approves internally -> Forward to Around Ethiopia System Administration
        await vacancies.updateOne(
          { _id: objId },
          {
            $set: {
              internalApprovalStatus: 'manager_approved',
              internalManagerName: managerName || session.name,
              internalRejectionReason: undefined,
              status: 'pending',
              updatedAt: now,
            },
          }
        );

        // 1. Notify Department Head
        await notifications.insertOne({
          userId: vac.ownerId,
          title: '✅ Manager Endorsed Vacancy: Sent to System Admin',
          message: `HR Manager (${managerName || session.name}) approved "${vac.title}". It has been submitted to Around Ethiopia System Administration for public publishing approval.`,
          type: 'SYSTEM',
          relatedId: itemId,
          isRead: false,
          createdAt: now,
        });

        // 2. Notify Around Ethiopia System Admin
        const admins = await users.find({ role: 'ADMIN' }).toArray();
        for (const adm of admins) {
          await notifications.insertOne({
            userId: adm._id.toString(),
            title: 'New Vacancy Approval Required (Manager-Approved)',
            message: `${vac.businessName} HR Manager endorsed "${vac.title}" (${vac.department}). Pending review before publishing.`,
            type: 'verification',
            relatedId: itemId,
            isRead: false,
            createdAt: now,
          });
        }

        return NextResponse.json({ success: true, message: 'Manager sign-off granted. Sent to Around Ethiopia Admin.' });
      } else if (action === 'reject') {
        const reason = rejectionReason || 'Manager requested adjustments to qualifications or salary.';
        await vacancies.updateOne(
          { _id: objId },
          {
            $set: {
              internalApprovalStatus: 'manager_rejected',
              internalManagerName: managerName || session.name,
              internalRejectionReason: reason,
              updatedAt: now,
            },
          }
        );

        // Notify Department Head with Reason
        await notifications.insertOne({
          userId: vac.ownerId,
          title: '⚠️ Internal Vacancy Revision Requested by HR Manager',
          message: `HR Manager (${managerName || session.name}) requested revisions on "${vac.title}". Reason: ${reason}. Please update the vacancy draft.`,
          type: 'warning',
          relatedId: itemId,
          isRead: false,
          createdAt: now,
        });

        return NextResponse.json({ success: true, message: 'Internal revision feedback dispatched to Department Head.' });
      }
    }

    return NextResponse.json({ error: 'Unsupported workflow action.' }, { status: 400 });
  } catch (err) {
    console.error('[Workflow PATCH Error]', err);
    return NextResponse.json({ error: 'Failed to update workflow item.' }, { status: 500 });
  }
}
