// app/api/user/favorites/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const session = await requireSession();
    const { favorites } = await getCollections();
    const favs = await favorites.find({ userId: session.id }).toArray();
    return NextResponse.json({ favorites: favs.map((f) => f.businessId) });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const { placeId } = await req.json();
    if (!placeId) return NextResponse.json({ error: 'placeId required.' }, { status: 400 });
    const { favorites } = await getCollections();
    const existing = await favorites.findOne({ userId: session.id, businessId: placeId });
    if (!existing) {
      await favorites.insertOne({ userId: session.id, businessId: placeId, createdAt: new Date() });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const { placeId } = await req.json();
    if (!placeId) return NextResponse.json({ error: 'placeId required.' }, { status: 400 });
    const { favorites } = await getCollections();
    await favorites.deleteOne({ userId: session.id, businessId: placeId });
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

// Get user profile
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { users } = await getCollections();
    const allowed = ['name', 'city', 'avatar'];
    const update: Record<string, unknown> = { updatedAt: new Date() };
    for (const key of allowed) {
      if (body[key] !== undefined) update[key] = body[key];
    }
    await users.updateOne({ _id: new ObjectId(session.id) }, { $set: update });
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
