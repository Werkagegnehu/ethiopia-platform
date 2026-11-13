// app/api/reviews/route.ts — Create and list reviews
import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);

    const { reviews } = await getCollections();
    const filter: Record<string, unknown> = { isHidden: false };
    if (businessId) filter.businessId = businessId;
    if (userId) filter.userId = userId;

    const [items, total] = await Promise.all([
      reviews.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      reviews.countDocuments(filter),
    ]);

    return NextResponse.json({
      reviews: items.map((r) => ({ ...r, id: r._id!.toString(), _id: undefined })),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error('[Reviews GET]', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { businessId, rating, text } = body;

    if (!businessId) return NextResponse.json({ error: 'businessId required.' }, { status: 400 });
    if (!rating || rating < 1 || rating > 5) return NextResponse.json({ error: 'Rating must be 1–5.' }, { status: 400 });

    const { reviews } = await getCollections();

    // Users can only submit one review per business
    const existing = await reviews.findOne({ businessId, userId: session.id });
    if (existing) {
      return NextResponse.json({ error: 'You have already reviewed this business. Edit your existing review.' }, { status: 409 });
    }

    const now = new Date();
    const result = await reviews.insertOne({
      businessId,
      userId: session.id,
      userName: session.name,
      rating: Math.floor(rating),
      text: text?.trim() || undefined,
      isVerified: false,
      isHidden: false,
      reportCount: 0,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, id: result.insertedId.toString() }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    console.error('[Reviews POST]', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { reviewId, rating, text, ownerResponse, isHidden } = body;

    if (!reviewId) return NextResponse.json({ error: 'reviewId is required.' }, { status: 400 });

    const { reviews, businesses } = await getCollections();
    const { ObjectId } = await import('mongodb');
    const review = await reviews.findOne({ _id: new ObjectId(reviewId) });
    if (!review) return NextResponse.json({ error: 'Review not found.' }, { status: 404 });

    const update: Record<string, unknown> = { updatedAt: new Date() };

    // 1. Author editing their own review
    if (review.userId === session.id) {
      if (rating !== undefined && rating >= 1 && rating <= 5) update.rating = Math.floor(rating);
      if (text !== undefined) update.text = text.trim();
    }

    // 2. Business owner responding to a review
    if (ownerResponse !== undefined) {
      const biz = await businesses.findOne({ _id: new ObjectId(review.businessId) });
      if (biz && (biz.ownerId === session.id || session.role === 'ADMIN')) {
        update.ownerResponse = ownerResponse.trim();
        update.ownerResponseAt = new Date();
      } else {
        return NextResponse.json({ error: 'Only the business owner can reply.' }, { status: 403 });
      }
    }

    // 3. Support / Admin moderating (hiding/unhiding)
    if (isHidden !== undefined) {
      if (!['SUPPORT', 'ADMIN'].includes(session.role)) {
        return NextResponse.json({ error: 'Moderation privileges required.' }, { status: 403 });
      }
      update.isHidden = Boolean(isHidden);
    }

    await reviews.updateOne({ _id: new ObjectId(reviewId) }, { $set: update });
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const reviewId = searchParams.get('id');
    if (!reviewId) return NextResponse.json({ error: 'id parameter required.' }, { status: 400 });

    const { reviews } = await getCollections();
    const { ObjectId } = await import('mongodb');
    const review = await reviews.findOne({ _id: new ObjectId(reviewId) });
    if (!review) return NextResponse.json({ error: 'Review not found.' }, { status: 404 });

    // Only review author or admin can delete
    if (review.userId !== session.id && session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    await reviews.deleteOne({ _id: new ObjectId(reviewId) });
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

