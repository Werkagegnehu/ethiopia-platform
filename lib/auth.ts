// lib/auth.ts — Server-side authentication utilities (JWT + PBKDF2 hashing)
// NOT imported by client components. Server only.

import { cookies } from 'next/headers';
import { getDatabase } from './mongodb';

// ── Types ─────────────────────────────────────────────────────────────────────

export type UserRole = 'USER' | 'BUSINESS' | 'VERIFIER' | 'SUPPORT' | 'ADMIN';

export interface JWTPayload {
  sub: string;       // user _id (string)
  email: string;
  role: UserRole;
  name: string;
  iat: number;
  exp: number;
}

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  avatar?: string;
  city?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_key_around_ethiopia_local_development_only_12345';
const JWT_EXPIRES_SECONDS = 7 * 24 * 60 * 60; // 7 days
export const SESSION_COOKIE = 'ae_session';

// ── Simple JWT (HMAC-SHA256 via SubtleCrypto) ─────────────────────────────────

function base64urlEncode(input: ArrayBuffer | Uint8Array): string {
  const bytes = input instanceof ArrayBuffer ? new Uint8Array(input) : input;
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function base64urlDecode(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']
  );
}

export async function signJWT(payload: Omit<JWTPayload, 'iat' | 'exp'>): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JWTPayload = { ...payload, iat: now, exp: now + JWT_EXPIRES_SECONDS };
  const enc = new TextEncoder();
  const header = base64urlEncode(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body   = base64urlEncode(enc.encode(JSON.stringify(fullPayload)));
  const message = `${header}.${body}`;
  const key = await hmacKey(JWT_SECRET);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return `${message}.${base64urlEncode(sig)}`;
}

export async function verifyJWT(token: string): Promise<JWTPayload | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const enc = new TextEncoder();
    const key = await hmacKey(JWT_SECRET);
    const valid = await crypto.subtle.verify('HMAC', key, base64urlDecode(sig) as unknown as BufferSource, enc.encode(`${header}.${body}`));
    if (!valid) return null;
    const payload: JWTPayload = JSON.parse(new TextDecoder().decode(base64urlDecode(body)));
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

// ── Password hashing (PBKDF2 via SubtleCrypto) ────────────────────────────────

async function deriveKey(password: string, salt: Uint8Array): Promise<ArrayBuffer> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as unknown as BufferSource, iterations: 100_000 },
    baseKey, 256
  );
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await deriveKey(password, salt);
  return `${base64urlEncode(salt)}:${base64urlEncode(new Uint8Array(derived))}`;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    const [saltB64, hashB64] = hash.split(':');
    if (!saltB64 || !hashB64) return false;
    const salt = base64urlDecode(saltB64);
    const derived = await deriveKey(password, salt);
    const expected = base64urlDecode(hashB64);
    const actual = new Uint8Array(derived);
    if (actual.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
    return diff === 0;
  } catch {
    return false;
  }
}

// ── Session helpers ───────────────────────────────────────────────────────────

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const payload = await verifyJWT(token);
    if (!payload) return null;
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new Error('UNAUTHENTICATED');
  return session;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionUser> {
  const session = await requireSession();
  if (!allowedRoles.includes(session.role)) throw new Error('FORBIDDEN');
  return session;
}

// ── Role helpers ──────────────────────────────────────────────────────────────

export function isAdmin(role: UserRole): boolean { return role === 'ADMIN'; }
export function isVerifier(role: UserRole): boolean { return role === 'VERIFIER' || role === 'ADMIN'; }
export function isSupport(role: UserRole): boolean { return role === 'SUPPORT' || role === 'ADMIN'; }
export function isBusiness(role: UserRole): boolean { return role === 'BUSINESS' || role === 'ADMIN'; }

// ── User lookup ───────────────────────────────────────────────────────────────

export async function getUserById(id: string) {
  try {
    const { db } = await getDatabase();
    const { ObjectId } = await import('mongodb');
    return db.collection('users').findOne({ _id: new ObjectId(id) });
  } catch {
    return null;
  }
}
