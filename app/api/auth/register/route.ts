// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { signJWT, hashPassword, SESSION_COOKIE, type UserRole } from '@/lib/auth';
import { getCollections, auditLog } from '@/lib/db-models';

// Rate-limit: simple in-memory counter (reset on cold start — sufficient for dev)
const registrationAttempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = registrationAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    registrationAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  entry.count++;
  if (entry.count > 10) return true;
  return false;
}

const ALLOWED_SELF_REGISTER_ROLES: UserRole[] = ['USER', 'BUSINESS'];

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: 'Too many registration attempts. Please wait 15 minutes.' }, { status: 429 });
    }

    const body = await req.json();
    const name  = (body.name || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = (body.password || '').trim();
    const role: UserRole = ALLOWED_SELF_REGISTER_ROLES.includes(body.role) ? body.role : 'USER';
    const city  = (body.city || 'Addis Ababa').trim();

    // Corporate fields for Business role
    const businessName = (body.businessName || name).trim();
    const categoryName = (body.categoryName || 'Hotels & Accommodations').trim();
    const businessPhone = (body.phone || '').trim();
    const officialWebsite = (body.website || '').trim();
    const departmentHead = (body.departmentHead || name).trim();

    // Validation
    if (!name || name.length < 2) return NextResponse.json({ error: 'Full name must be at least 2 characters.' }, { status: 400 });
    if (!email || !email.includes('@')) return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 });
    if (!password || password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });

    const { users, businesses, notifications, companyBranches, companyTeam } = await getCollections();
    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();

    const result = await users.insertOne({
      name,
      email,
      passwordHash,
      role,
      city,
      favoritePlaces: [],
      isActive: true,
      isSuspended: false,
      createdAt: now,
      updatedAt: now,
    });

    const userId = result.insertedId.toString();

    // If registering as a Business Enterprise, create pending official profile, branch, and team
    let registeredBusinessId: string | undefined;
    if (role === 'BUSINESS') {
      const slug = businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Math.random().toString(36).substring(2, 6);

      const bizResult = await businesses.insertOne({
        ownerId: userId,
        name: businessName,
        slug,
        categoryId: 'hotels',
        categoryName,
        cityName: city,
        address: `${city}, Ethiopia`,
        phone: businessPhone,
        website: officialWebsite,
        description: `Official profile for ${businessName}. Discover accommodations, verified corporate services, and job vacancies.`,
        images: [],
        services: ['Customer Support', 'Corporate Inquiries'],
        facilities: [],
        prices: [],
        reviewCount: 0,
        viewCount: 0,
        favoriteCount: 0,
        status: 'pending', // Requires System Admin Approval
        verificationStatus: 'pending',
        isFeatured: false,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });

      registeredBusinessId = bizResult.insertedId.toString();

      // Create Headquarter Branch
      await companyBranches.insertOne({
        businessId: registeredBusinessId,
        ownerId: userId,
        branchName: `${businessName} Headquarters`,
        cityName: city,
        address: `Main Boulevard, ${city}`,
        phone: businessPhone || '+251 11 000 0000',
        email,
        managerName: departmentHead,
        departments: ['Human Resources', 'Operations', 'Finance', 'Guest Services'],
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });

      // Create Department Head in Company Team
      await companyTeam.insertOne({
        businessId: registeredBusinessId,
        ownerId: userId,
        name: departmentHead,
        email,
        phone: businessPhone,
        role: 'DEPARTMENT_HEAD',
        department: 'Corporate & HR Management',
        delegatedPermissions: {
          canPostJobs: true,
          canScreenCandidates: true,
          canApproveHires: true,
          canManageBranches: true,
          canEditProfile: true,
        },
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });

      // 1. Notify System Administrators
      const admins = await users.find({ role: 'ADMIN' }, { projection: { _id: 1 } }).toArray();
      for (const admin of admins) {
        await notifications.insertOne({
          userId: admin._id!.toString(),
          title: 'New Enterprise Business Registration',
          message: `${businessName} (${categoryName}, ${city}) registered and submitted its official profile for System Admin verification.`,
          type: 'verification',
          relatedId: registeredBusinessId,
          isRead: false,
          createdAt: now,
        });
      }

      // 2. Notify the new Business Owner & Department Head
      await notifications.insertOne({
        userId,
        title: 'Enterprise Registration Received',
        message: `Welcome to Around Ethiopia! Your company profile for ${businessName} has been submitted for System Admin verification. You can now configure HR vacancies, company branches, and staff delegations.`,
        type: 'info',
        relatedId: registeredBusinessId,
        isRead: false,
        createdAt: now,
      });
    }

    const token = await signJWT({ sub: userId, email, role, name });
    await auditLog(userId, email, role, 'REGISTER', role === 'BUSINESS' ? 'business' : 'user', registeredBusinessId);

    const res = NextResponse.json({
      success: true,
      user: {
        id: userId,
        name,
        email,
        role,
        city,
        favoritePlaces: [],
        businessId: registeredBusinessId,
      },
    }, { status: 201 });

    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return res;
  } catch (err) {
    console.error('[Auth Register Error]', err);
    return NextResponse.json({ error: 'Service unavailable. Please try again later.' }, { status: 503 });
  }
}
