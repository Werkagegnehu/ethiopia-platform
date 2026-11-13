// app/api/admin/overview/route.ts — Admin dashboard stats
import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';

export async function GET() {
  try {
    await requireRole(['ADMIN']);
    const { users, businesses, reviews, tickets, reports, verifications } = await getCollections();

    const [
      totalUsers, totalBusinesses, pendingBusinesses, verifiedBusinesses,
      totalReviews, openTickets, pendingReports,
      recentUsers, recentBusinesses,
    ] = await Promise.all([
      users.countDocuments({ isActive: true }),
      businesses.countDocuments({ isActive: true }),
      businesses.countDocuments({ status: 'pending' }),
      businesses.countDocuments({ status: 'verified' }),
      reviews.countDocuments({ isHidden: false }),
      tickets.countDocuments({ status: { $in: ['open', 'in_progress'] } }),
      reports.countDocuments({ status: 'pending' }),
      users.find({ isActive: true }, { projection: { passwordHash: 0 } })
        .sort({ createdAt: -1 }).limit(5).toArray(),
      businesses.find({ isActive: true }).sort({ createdAt: -1 }).limit(5).toArray(),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalBusinesses,
        pendingBusinesses,
        verifiedBusinesses,
        totalReviews,
        openTickets,
        pendingReports,
      },
      recentUsers: recentUsers.map((u) => ({ id: u._id!.toString(), name: u.name, email: u.email, role: u.role, createdAt: u.createdAt })),
      recentBusinesses: recentBusinesses.map((b) => ({ id: b._id!.toString(), name: b.name, status: b.status, categoryName: b.categoryName, createdAt: b.createdAt })),
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHENTICATED') return NextResponse.json({ error: 'Auth required.' }, { status: 401 });
    if (err instanceof Error && err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    console.error('[Admin Overview]', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}
