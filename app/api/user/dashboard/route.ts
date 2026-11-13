// app/api/user/dashboard/route.ts — Registered User dashboard data
import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const session = await requireSession();
    const { users, reviews, favorites, notifications, tickets } = await getCollections();

    const user = await users.findOne({ _id: new ObjectId(session.id) });
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 });

    const [favList, myReviews, unreadNotifications, openTickets] = await Promise.all([
      favorites.find({ userId: session.id }).sort({ createdAt: -1 }).limit(20).toArray(),
      reviews.find({ userId: session.id }).sort({ createdAt: -1 }).limit(20).toArray(),
      notifications.countDocuments({ userId: session.id, isRead: false }),
      tickets.countDocuments({ userId: session.id, status: { $in: ['open', 'in_progress'] } }),
    ]);

    const allNotifications = await notifications
      .find({ userId: session.id })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    return NextResponse.json({
      user: {
        id: user._id!.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        city: user.city,
        createdAt: user.createdAt,
      },
      stats: {
        favoriteCount: favList.length,
        reviewCount: myReviews.length,
        unreadNotifications,
        openTickets,
      },
      favorites: favList.map((f) => f.businessId),
      reviews: myReviews.map((r) => ({
        id: r._id!.toString(),
        businessId: r.businessId,
        rating: r.rating,
        text: r.text,
        createdAt: r.createdAt,
        ownerResponse: r.ownerResponse,
      })),
      notifications: allNotifications.map((n) => ({
        id: n._id!.toString(),
        title: n.title,
        message: n.message,
        type: n.type,
        isRead: n.isRead,
        createdAt: n.createdAt,
      })),
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    console.error('[Dashboard Error]', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
