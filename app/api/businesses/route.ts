// app/api/businesses/route.ts — Public listing and owner creation
import { NextRequest, NextResponse } from 'next/server';
import { getSession, requireSession, isBusiness, type UserRole } from '@/lib/auth';
import { getCollections, auditLog } from '@/lib/db-models';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const { businesses } = await getCollections();

    // Auth check for owner-only listings
    const session = await getSession();
    const ownerId = searchParams.get('ownerId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '12'), 50);

    const filter: Record<string, unknown> = {};

    const showAll = searchParams.get('all') === 'true' && session?.role === 'ADMIN';

    if (ownerId) {
      // Only the owner or admin can see their own listing
      if (!session) return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
      if (session.id !== ownerId && session.role !== 'ADMIN' && session.role !== 'VERIFIER') {
        return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
      }
      filter.ownerId = ownerId;
      if (status) filter.status = status;
    } else if (showAll) {
      if (status) filter.status = status;
    } else {
      // Public: only show verified active businesses
      filter.status = 'verified';
      filter.isActive = true;
    }

    const city = searchParams.get('city');
    const category = searchParams.get('category');
    const q = searchParams.get('q');
    if (city) filter.cityName = { $regex: city, $options: 'i' };
    if (category) filter.categoryId = category;
    if (q) filter.$text = { $search: q };

    const [items, total] = await Promise.all([
      businesses.find(filter).sort({ isFeatured: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      businesses.countDocuments(filter),
    ]);

    return NextResponse.json({
      businesses: items.map((b) => ({ ...b, id: b._id!.toString(), _id: b._id!.toString() })),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error('[Businesses GET]', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    if (!isBusiness(session.role as UserRole)) {
      return NextResponse.json({ error: 'Business account required to create listings.' }, { status: 403 });
    }

    const body = await req.json();
    const { name, categoryId, categoryName, cityName, region, address, lat, lng,
            phone, website, description, coverImage, priceAmount, priceCurrency, priceUnit } = body;

    if (!name?.trim()) return NextResponse.json({ error: 'Business name required.' }, { status: 400 });
    if (!categoryId) return NextResponse.json({ error: 'Category required.' }, { status: 400 });

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    const now = new Date();

    const { businesses } = await getCollections();
    const result = await businesses.insertOne({
      ownerId: session.id,
      name: name.trim(),
      slug,
      categoryId,
      categoryName: categoryName || '',
      cityName: cityName || '',
      region: region || '',
      address: address || '',
      lat: lat ? parseFloat(lat) : undefined,
      lng: lng ? parseFloat(lng) : undefined,
      phone: phone || undefined,
      website: website || undefined,
      description: description?.trim() || undefined,
      coverImage: coverImage || undefined,
      images: coverImage ? [coverImage] : [],
      services: [],
      facilities: [],
      prices: priceAmount ? [{
        amount: parseFloat(priceAmount),
        currency: priceCurrency || 'ETB',
        unit: priceUnit || 'per visit',
        isVerified: false,
        lastUpdated: now,
      }] : [],
      rating: undefined,
      reviewCount: 0,
      viewCount: 0,
      favoriteCount: 0,
      status: 'pending',
      verificationStatus: 'pending',
      isFeatured: false,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    await auditLog(session.id, session.email, session.role as UserRole, 'BUSINESS_CREATE', 'business', result.insertedId.toString());

    return NextResponse.json({ success: true, id: result.insertedId.toString() }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    console.error('[Businesses POST]', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
