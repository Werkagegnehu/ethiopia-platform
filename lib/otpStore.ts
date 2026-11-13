// lib/otpStore.ts
// Production-grade OTP management with cryptographic hashing, attempt limiting, and TTL expiration.
// CRITICAL SECURITY: Never stores plaintext OTPs in database or memory. Never logs OTPs or passwords.

import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import { getCollections } from './db-models';
import { hashPassword } from './auth';

interface MemoryOtpRecord {
  userId: string;
  email: string;
  otpHash: string; // HMAC-SHA256 hash (never plaintext)
  salt: string;
  verified: boolean;
  attempts: number;
  expiresAt: number;
  createdAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var _memoryOtpStore: Map<string, MemoryOtpRecord> | undefined;
  // eslint-disable-next-line no-var
  var _otpRateLimitStore: Map<string, number[]> | undefined;
}

const memoryStore: Map<string, MemoryOtpRecord> =
  global._memoryOtpStore || (global._memoryOtpStore = new Map());

const rateLimitStore: Map<string, number[]> =
  global._otpRateLimitStore || (global._otpRateLimitStore = new Map());

// Generate cryptographically secure random 6-digit code
export function generateOtpCode(): string {
  // cryptographically uniform integer between 100000 and 999999 inclusive
  return crypto.randomInt(100000, 1000000).toString();
}

// Compute secure HMAC-SHA256 hash of OTP with cryptographic salt
export function hashOtp(otp: string, salt: string): string {
  return crypto.createHmac('sha256', salt).update(otp.trim()).digest('hex');
}

// Timing-safe comparison of two hex hashes
function timingSafeHashEqual(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

// Rate-limiting check for OTP requests (cooldown & hourly limit)
export function checkOtpRateLimit(identifier: string): { allowed: boolean; error?: string } {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(identifier) || []).filter(
    (ts) => now - ts < 60 * 60 * 1000 // keep last 60 minutes
  );

  // In development, shorten cooldown to 5 seconds for rapid testing; 60 seconds in production
  const cooldownMs = process.env.NODE_ENV === 'production' ? 60 * 1000 : 5 * 1000;
  const lastRequest = timestamps[timestamps.length - 1];
  if (lastRequest && now - lastRequest < cooldownMs) {
    const secondsWait = Math.ceil((cooldownMs - (now - lastRequest)) / 1000);
    return {
      allowed: false,
      error: `Please wait ${secondsWait} seconds before requesting another code.`,
    };
  }

  // Check hourly limit (max 5 in prod, 20 in dev)
  const maxHourly = process.env.NODE_ENV === 'production' ? 5 : 20;
  if (timestamps.length >= maxHourly) {
    return {
      allowed: false,
      error: 'Too many verification code requests. Please try again after an hour.',
    };
  }

  return { allowed: true };
}

// Record an OTP request attempt after successful dispatch
export function recordOtpRateLimit(identifier: string): void {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(identifier) || []).filter(
    (ts) => now - ts < 60 * 60 * 1000
  );
  timestamps.push(now);
  rateLimitStore.set(identifier, timestamps);
}

// Clear rate limits for an identifier (e.g. if delivery failed or in dev testing)
export function clearOtpRateLimit(identifier: string): void {
  rateLimitStore.delete(identifier);
}

// 1. Create and persist OTP for user (stores ONLY secure hash, expires in 10 minutes)
export async function createPasswordResetOtp(email: string, userId: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  const otp = generateOtpCode();
  const salt = crypto.randomBytes(16).toString('hex');
  const otpHash = hashOtp(otp, salt);
  const now = Date.now();
  const expiresAt = now + 10 * 60 * 1000; // 10 minutes

  // Invalidate any existing memory records
  memoryStore.set(normalizedEmail, {
    userId,
    email: normalizedEmail,
    otpHash,
    salt,
    verified: false,
    attempts: 0,
    expiresAt,
    createdAt: now,
  });

  // Save to MongoDB with user ID and hash only
  try {
    const { otpResets } = await getCollections();
    // Invalidate old OTPs for this email
    await otpResets.deleteMany({ email: normalizedEmail });
    await otpResets.insertOne({
      userId,
      email: normalizedEmail,
      otpHash,
      salt,
      verified: false,
      attempts: 0,
      expiresAt: new Date(expiresAt),
      createdAt: new Date(now),
      updatedAt: new Date(now),
    });
  } catch (err) {
    console.warn('[OTP Store] MongoDB write failed, using memory fallback:', err instanceof Error ? err.message : err);
  }

  return otp;
}

// Invalidate OTP immediately if email delivery fails
export async function deletePasswordResetOtp(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  memoryStore.delete(normalizedEmail);
  try {
    const { otpResets } = await getCollections();
    await otpResets.deleteMany({ email: normalizedEmail });
  } catch {
    // non-critical
  }
}

// 2. Verify OTP code with attempt limiting and timing-safe hash check
export async function verifyPasswordResetOtp(
  email: string,
  inputOtp: string
): Promise<{ success: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanOtp = inputOtp.trim();

  if (!cleanOtp || cleanOtp.length !== 6 || !/^\d{6}$/.test(cleanOtp)) {
    return { success: false, error: 'Please enter a valid 6-digit numeric verification code.' };
  }

  // Check MongoDB first
  try {
    const { otpResets } = await getCollections();
    const doc = await otpResets.findOne({ email: normalizedEmail });

    if (doc) {
      if (new Date() > doc.expiresAt) {
        await otpResets.deleteMany({ email: normalizedEmail });
        memoryStore.delete(normalizedEmail);
        return { success: false, error: 'This verification code has expired. Please request a new one.' };
      }

      if (doc.attempts >= 5) {
        await otpResets.deleteMany({ email: normalizedEmail });
        memoryStore.delete(normalizedEmail);
        return {
          success: false,
          error: 'Too many incorrect attempts. This code has been deactivated for security. Please request a new code.',
        };
      }

      // Atomically increment attempt count
      await otpResets.updateOne({ _id: doc._id }, { $inc: { attempts: 1 }, $set: { updatedAt: new Date() } });

      const computedHash = hashOtp(cleanOtp, doc.salt);
      const isMatch = timingSafeHashEqual(computedHash, doc.otpHash);

      if (!isMatch) {
        const remaining = Math.max(0, 5 - (doc.attempts + 1));
        if (remaining === 0) {
          await otpResets.deleteMany({ email: normalizedEmail });
          memoryStore.delete(normalizedEmail);
          return {
            success: false,
            error: 'Too many incorrect attempts. This code has been deactivated. Please request a new code.',
          };
        }
        return {
          success: false,
          error: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
        };
      }

      // Valid match: mark verified
      await otpResets.updateOne({ _id: doc._id }, { $set: { verified: true, updatedAt: new Date() } });

      const mem = memoryStore.get(normalizedEmail);
      if (mem) mem.verified = true;

      return { success: true };
    }
  } catch {
    // Proceed to memory fallback
  }

  // Memory fallback
  const memDoc = memoryStore.get(normalizedEmail);
  if (!memDoc) {
    return { success: false, error: 'No active verification code found for this email. Please request a new code.' };
  }

  if (Date.now() > memDoc.expiresAt) {
    memoryStore.delete(normalizedEmail);
    return { success: false, error: 'This verification code has expired. Please request a new one.' };
  }

  if (memDoc.attempts >= 5) {
    memoryStore.delete(normalizedEmail);
    return {
      success: false,
      error: 'Too many incorrect attempts. This code has been deactivated for security. Please request a new code.',
    };
  }

  memDoc.attempts++;
  const computedHash = hashOtp(cleanOtp, memDoc.salt);
  const isMatch = timingSafeHashEqual(computedHash, memDoc.otpHash);

  if (!isMatch) {
    const remaining = Math.max(0, 5 - memDoc.attempts);
    if (remaining === 0) {
      memoryStore.delete(normalizedEmail);
      return {
        success: false,
        error: 'Too many incorrect attempts. This code has been deactivated. Please request a new code.',
      };
    }
    return {
      success: false,
      error: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
    };
  }

  memDoc.verified = true;
  return { success: true };
}

// 3. Complete password reset with new password
export async function completePasswordReset(
  email: string,
  inputOtp: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanOtp = inputOtp.trim();

  if (!newPassword || newPassword.length < 8) {
    return { success: false, error: 'Password must be at least 8 characters long.' };
  }

  // Verify that an active verified OTP record exists
  let targetUserId: string | null = null;
  let isVerified = false;

  try {
    const { otpResets } = await getCollections();
    const doc = await otpResets.findOne({ email: normalizedEmail });

    if (doc && doc.verified && new Date() <= doc.expiresAt) {
      const computedHash = hashOtp(cleanOtp, doc.salt);
      if (timingSafeHashEqual(computedHash, doc.otpHash)) {
        isVerified = true;
        targetUserId = doc.userId;
      }
    }
  } catch {
    // Memory fallback
  }

  if (!isVerified) {
    const mem = memoryStore.get(normalizedEmail);
    if (mem && mem.verified && Date.now() <= mem.expiresAt) {
      const computedHash = hashOtp(cleanOtp, mem.salt);
      if (timingSafeHashEqual(computedHash, mem.otpHash)) {
        isVerified = true;
        targetUserId = mem.userId;
      }
    }
  }

  if (!isVerified || !targetUserId) {
    return {
      success: false,
      error: 'Verification session has expired or is invalid. Please request and verify your OTP code again.',
    };
  }

  // Hash new password using project standard PBKDF2
  const newHash = await hashPassword(newPassword);

  // Update in MongoDB ensuring target user ID matches
  try {
    const { users, otpResets } = await getCollections();
    const query = ObjectId.isValid(targetUserId)
      ? { _id: new ObjectId(targetUserId), email: normalizedEmail }
      : { email: normalizedEmail };

    const updateResult = await users.updateOne(query, {
      $set: {
        passwordHash: newHash,
        updatedAt: new Date(),
        lastPasswordResetAt: new Date(),
      },
    });

    if (updateResult.matchedCount === 0) {
      return { success: false, error: 'User account not found. Please contact support.' };
    }

    // IMMEDIATELY invalidate all OTP records for this user
    await otpResets.deleteMany({ email: normalizedEmail });
  } catch (err) {
    console.error('[OTP Store] Failed to update user password in DB:', err);
    return { success: false, error: 'Database update failed. Please try again.' };
  }

  // Clear memory store
  memoryStore.delete(normalizedEmail);

  return { success: true };
}
