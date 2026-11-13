// app/api/auth/seed/route.ts
// One-time seed endpoint: creates admin + demo accounts if they don't exist.
// Should be protected in production (e.g., require a SEED_SECRET env var).
// DELETE this route or restrict it after first deployment.

import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, type UserRole } from '@/lib/auth';
import { getCollections } from '@/lib/db-models';

const SEED_SECRET = process.env.SEED_SECRET || 'dev-seed-only';

const SEED_USERS: Array<{
  name: string; email: string; password: string; role: UserRole; city: string;
}> = [
  { name: 'Admin User',       email: 'admin@aroundethiopia.com',   password: 'AdminSecure#2026', role: 'ADMIN',    city: 'Addis Ababa' },
  { name: 'Dawit Tadesse',    email: 'dawit@example.com',          password: 'password123',       role: 'USER',     city: 'Addis Ababa' },
  { name: 'Helen Berhe',      email: 'helen@example.com',          password: 'password123',       role: 'BUSINESS', city: 'Hawassa' },
  { name: 'Marta Haile',      email: 'marta@example.com',          password: 'password123',       role: 'VERIFIER', city: 'Addis Ababa' },
  { name: 'Samuel Tesfaye',   email: 'samuel@example.com',         password: 'password123',       role: 'SUPPORT',  city: 'Addis Ababa' },
];

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-seed-secret');
  if (secret !== SEED_SECRET) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const { users } = await getCollections();
  const results: string[] = [];

  for (const u of SEED_USERS) {
    const existing = await users.findOne({ email: u.email });
    if (existing) {
      results.push(`SKIP: ${u.email} (already exists)`);
      continue;
    }
    const passwordHash = await hashPassword(u.password);
    const now = new Date();
    await users.insertOne({
      name: u.name,
      email: u.email,
      passwordHash,
      role: u.role,
      city: u.city,
      favoritePlaces: [],
      isActive: true,
      isSuspended: false,
      createdAt: now,
      updatedAt: now,
    });
    results.push(`CREATED: ${u.email} (${u.role})`);
  }

  return NextResponse.json({ results });
}
