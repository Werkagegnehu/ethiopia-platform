// app/api/business/branches/route.ts — Company Locations & Multi-Branch Network API
import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { getCollections, auditLog, type CompanyBranchDoc } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');

    const { companyBranches } = await getCollections();
    const query: Record<string, unknown> = {};

    if (businessId) {
      query.businessId = businessId;
    } else if (session.role === 'BUSINESS') {
      query.ownerId = session.id;
    }

    const branches = await companyBranches.find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      branches: branches.map((b) => ({ ...b, id: b._id!.toString(), _id: b._id!.toString() })),
    });
  } catch (err) {
    console.error('[Branches GET Error]', err);
    return NextResponse.json({ error: 'Failed to load branches.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    if (!['BUSINESS', 'ADMIN'].includes(session.role)) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const body = await req.json();
    const { businessId, branchName, cityName, address, phone, email, managerName, departments } = body;

    if (!branchName || !cityName || !address || !phone) {
      return NextResponse.json({ error: 'Branch name, city, address, and phone number are required.' }, { status: 400 });
    }

    const { companyBranches, notifications } = await getCollections();
    const now = new Date();

    const newBranch: CompanyBranchDoc = {
      businessId: businessId || '',
      ownerId: session.id,
      branchName: branchName.trim(),
      cityName: cityName.trim(),
      address: address.trim(),
      phone: phone.trim(),
      email: email ? email.trim().toLowerCase() : undefined,
      managerName: managerName ? managerName.trim() : undefined,
      departments: Array.isArray(departments) ? departments : (departments || 'General Operations').split(',').map((d: string) => d.trim()),
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    const res = await companyBranches.insertOne(newBranch);

    await notifications.insertOne({
      userId: session.id,
      title: 'New Branch Location Registered',
      message: `${branchName} (${cityName}) added to company network. Ready to host vacancies and local staff.`,
      type: 'success',
      createdAt: now,
      isRead: false,
    });

    await auditLog(session.id, session.email, session.role, 'ADD_BRANCH', 'branch', res.insertedId.toString(), {
      branchName,
      cityName,
    });

    return NextResponse.json({
      success: true,
      branch: { ...newBranch, id: res.insertedId.toString(), _id: undefined },
    }, { status: 201 });
  } catch (err) {
    console.error('[Branches POST Error]', err);
    return NextResponse.json({ error: 'Failed to create branch.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required.' }, { status: 400 });

    const { companyBranches } = await getCollections();
    await companyBranches.deleteOne({
      _id: new ObjectId(id),
      ...(session.role !== 'ADMIN' ? { ownerId: session.id } : {}),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[Branches DELETE Error]', err);
    return NextResponse.json({ error: 'Failed to delete branch.' }, { status: 500 });
  }
}
