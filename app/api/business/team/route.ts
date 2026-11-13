// app/api/business/team/route.ts — Corporate HR Team & Delegation Management
import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { getCollections, auditLog, type CompanyTeamMemberDoc } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');

    const { companyTeam } = await getCollections();
    const query: Record<string, unknown> = {};

    if (businessId) {
      query.businessId = businessId;
    } else if (session.role === 'BUSINESS') {
      query.ownerId = session.id;
    }

    const members = await companyTeam.find(query).sort({ createdAt: -1 }).toArray();

    const teamList = members.map((m) => ({ ...m, id: m._id!.toString(), _id: m._id!.toString() }));
    return NextResponse.json({
      team: teamList,
      members: teamList,
    });
  } catch (err) {
    console.error('[Team GET Error]', err);
    return NextResponse.json({ error: 'Failed to load team members.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    if (!['BUSINESS', 'ADMIN'].includes(session.role)) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const body = await req.json();
    const { businessId, name, email, phone, role, department, permissions } = body;

    if (!name || !email || !role || !department) {
      return NextResponse.json({ error: 'Name, email, role, and department are required.' }, { status: 400 });
    }

    const { companyTeam, notifications } = await getCollections();
    const now = new Date();

    const newMember: CompanyTeamMemberDoc = {
      businessId: businessId || '',
      ownerId: session.id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || '',
      role: role || 'HR_EXPERT',
      department: department.trim(),
      delegatedPermissions: {
        canPostJobs: Boolean(permissions?.canPostJobs ?? true),
        canScreenCandidates: Boolean(permissions?.canScreenCandidates ?? true),
        canApproveHires: Boolean(permissions?.canApproveHires ?? (role === 'DEPARTMENT_HEAD' || role === 'HR_MANAGER')),
        canManageBranches: Boolean(permissions?.canManageBranches ?? (role === 'BRANCH_MANAGER')),
        canEditProfile: Boolean(permissions?.canEditProfile ?? false),
      },
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    const res = await companyTeam.insertOne(newMember);

    // Notify business owner / department head
    await notifications.insertOne({
      userId: session.id,
      title: 'Team Member Registered & Delegated',
      message: `${name} (${role}) added to ${department} with delegated permissions.`,
      type: 'info',
      createdAt: now,
      isRead: false,
    });

    await auditLog(session.id, session.email, session.role, 'ADD_TEAM_MEMBER', 'team', res.insertedId.toString(), {
      name,
      role,
      department,
    });

    return NextResponse.json({
      success: true,
      member: { ...newMember, id: res.insertedId.toString(), _id: undefined },
    }, { status: 201 });
  } catch (err) {
    console.error('[Team POST Error]', err);
    return NextResponse.json({ error: 'Failed to add team member.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { id, permissions, isActive } = body;

    if (!id) return NextResponse.json({ error: 'ID required.' }, { status: 400 });

    const { companyTeam } = await getCollections();
    const update: Record<string, unknown> = { updatedAt: new Date() };

    if (permissions !== undefined) update.delegatedPermissions = permissions;
    if (isActive !== undefined) update.isActive = Boolean(isActive);

    await companyTeam.updateOne(
      { _id: new ObjectId(id), ...(session.role !== 'ADMIN' ? { ownerId: session.id } : {}) },
      { $set: update }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[Team PATCH Error]', err);
    return NextResponse.json({ error: 'Failed to update member.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required.' }, { status: 400 });

    const { companyTeam } = await getCollections();
    await companyTeam.deleteOne({
      _id: new ObjectId(id),
      ...(session.role !== 'ADMIN' ? { ownerId: session.id } : {}),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[Team DELETE Error]', err);
    return NextResponse.json({ error: 'Failed to delete member.' }, { status: 500 });
  }
}
