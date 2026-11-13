// lib/db-models.ts — MongoDB document shapes and collection helpers
// Server-only. Never import this in client components.
// Verified & synchronized with active OTP models.

import { ObjectId } from 'mongodb';
import { getDatabase } from './mongodb';
import type { UserRole } from './auth';

// ── Document types ────────────────────────────────────────────────────────────

export interface UserDoc {
  _id?: ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  city?: string;
  avatar?: string;
  favoritePlaces: string[];
  isActive: boolean;
  isSuspended: boolean;
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface BusinessDoc {
  _id?: ObjectId;
  ownerId: string;          // user _id as string
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  cityId?: string;
  cityName?: string;
  region?: string;
  address?: string;
  lat?: number;
  lng?: number;
  phone?: string;
  email?: string;
  website?: string;
  description?: string;
  shortDescription?: string;
  coverImage?: string;
  images: string[];
  services: string[];
  facilities: Array<{ id: string; label: string; icon?: string; available: boolean }>;
  openingHours?: Record<string, { open: string; close: string; isClosed: boolean }>;
  prices: Array<{
    amount?: number;
    currency: string;
    unit: string;
    source?: string;
    lastUpdated?: Date;
    isVerified: boolean;
  }>;
  priceIndicator?: 'budget' | 'mid' | 'premium';
  rating?: number;
  reviewCount: number;
  viewCount: number;
  favoriteCount: number;
  // Verification
  status: 'draft' | 'pending' | 'verified' | 'rejected' | 'suspended';
  verificationStatus: 'unverified' | 'pending' | 'verified';
  rejectionReason?: string;
  verifiedAt?: Date;
  verifiedBy?: string;
  isFeatured: boolean;
  isActive: boolean;
  // Internal Company Approval Workflow (Department Head -> Manager -> Around Ethiopia System Admin)
  internalApprovalStatus?: 'department_draft' | 'pending_manager' | 'manager_approved' | 'manager_rejected';
  internalDepartmentHeadName?: string;
  internalManagerName?: string;
  internalRejectionReason?: string;
  // Provenance
  sourceName?: string;
  sourceUrl?: string;
  lastUpdated?: Date;
  googleMapsUrl?: string;
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewDoc {
  _id?: ObjectId;
  businessId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  text?: string;
  ownerResponse?: string;
  ownerResponseAt?: Date;
  isVerified: boolean;
  isHidden: boolean;
  reportCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FavoriteDoc {
  _id?: ObjectId;
  userId: string;
  businessId: string;
  createdAt: Date;
}

export interface NotificationDoc {
  _id?: ObjectId;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'review' | 'verification' | 'inquiry';
  relatedId?: string;
  isRead: boolean;
  createdAt: Date;
}

export interface SupportTicketDoc {
  _id?: ObjectId;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  category: 'general' | 'business' | 'review' | 'account' | 'other';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string;
  responses: Array<{ agentId: string; agentName: string; message: string; createdAt: Date }>;
  relatedBusinessId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportDoc {
  _id?: ObjectId;
  reporterId: string;
  reporterEmail: string;
  targetType: 'business' | 'review' | 'user';
  targetId: string;
  reason: string;
  details?: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  resolvedBy?: string;
  resolutionNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VerificationDoc {
  _id?: ObjectId;
  businessId: string;
  businessName: string;
  ownerId: string;
  verifierId?: string;
  verifierName?: string;
  status: 'pending' | 'approved' | 'rejected' | 'needs_info';
  notes?: string;
  checklist: {
    nameVerified: boolean;
    addressVerified: boolean;
    phoneVerified: boolean;
    websiteVerified: boolean;
    mapsVerified: boolean;
    duplicateChecked: boolean;
  };
  submittedAt: Date;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLogDoc {
  _id?: ObjectId;
  actorId: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, unknown>;
  ip?: string;
  createdAt: Date;
}

export interface InquiryDoc {
  _id?: ObjectId;
  businessId: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  message: string;
  ownerResponse?: string;
  respondedAt?: Date;
  isRead: boolean;
  createdAt: Date;
}

export interface OtpResetDoc {
  _id?: ObjectId;
  userId: string;       // User _id as string
  email: string;        // Normalized lowercase email
  otpHash: string;      // Cryptographic HMAC-SHA256 hash of OTP (NEVER plaintext)
  salt: string;         // Random cryptographic salt for hash
  verified: boolean;    // Whether code was validated on server
  attempts: number;     // Failed verification attempts (max 5)
  expiresAt: Date;      // 10 minutes from creation
  createdAt: Date;
  updatedAt: Date;
}

export interface JobVacancyDoc {
  _id?: ObjectId;
  businessId: string;
  businessName: string;
  ownerId: string;
  title: string;
  department: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
  location: string;
  cityName: string;
  salaryRange?: string;
  experienceLevel: string;
  deadline: Date;
  description: string;
  requirements: string[];
  responsibilities: string[];
  contactEmail: string;
  contactPhone?: string;
  status: 'draft' | 'pending' | 'active' | 'closed' | 'rejected';
  rejectionReason?: string;
  approvedByAdminId?: string;
  approvedAt?: Date;
  // Internal Company Approval Workflow (Department Head -> Manager -> Around Ethiopia System Admin)
  internalApprovalStatus?: 'department_draft' | 'pending_manager' | 'manager_approved' | 'manager_rejected';
  internalDepartmentHeadName?: string;
  internalManagerName?: string;
  internalRejectionReason?: string;
  applicationsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobApplicationDoc {
  _id?: ObjectId;
  vacancyId: string;
  vacancyTitle: string;
  businessId: string;
  businessName: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  candidateCity?: string;
  experienceYears?: number;
  coverLetter?: string;
  resumeUrl?: string;
  status: 'applied' | 'under_review' | 'shortlisted' | 'hired' | 'rejected';
  rejectionReason?: string;
  reviewedByExpertName?: string;
  hiredByManagerName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyTeamMemberDoc {
  _id?: ObjectId;
  businessId: string;
  ownerId: string;
  name: string;
  email: string;
  phone?: string;
  role: 'HR_MANAGER' | 'HR_EXPERT' | 'DEPARTMENT_HEAD' | 'BRANCH_MANAGER';
  department: string;
  delegatedPermissions: {
    canPostJobs: boolean;
    canScreenCandidates: boolean;
    canApproveHires: boolean;
    canManageBranches: boolean;
    canEditProfile: boolean;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyBranchDoc {
  _id?: ObjectId;
  businessId: string;
  ownerId: string;
  branchName: string;
  cityName: string;
  address: string;
  phone: string;
  email?: string;
  managerName?: string;
  departments: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ── Collection helpers ────────────────────────────────────────────────────────

let otpIndexesEnsured = false;
export async function ensureOtpIndexes() {
  if (otpIndexesEnsured) return;
  try {
    const { db } = await getDatabase();
    const col = db.collection<OtpResetDoc>('otp_resets');
    // TTL index for automatic expiration cleanup
    await col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    // Fast lookup index
    await col.createIndex({ email: 1, expiresAt: 1 });
    otpIndexesEnsured = true;
  } catch (err) {
    // Non-critical if index already exists
  }
}

export async function getCollections() {
  const { db } = await getDatabase();
  await ensureOtpIndexes();
  return {
    users:           db.collection<UserDoc>('users'),
    businesses:      db.collection<BusinessDoc>('businesses'),
    reviews:         db.collection<ReviewDoc>('reviews'),
    favorites:       db.collection<FavoriteDoc>('favorites'),
    notifications:   db.collection<NotificationDoc>('notifications'),
    tickets:         db.collection<SupportTicketDoc>('support_tickets'),
    reports:         db.collection<ReportDoc>('reports'),
    verifications:   db.collection<VerificationDoc>('verifications'),
    auditLogs:       db.collection<AuditLogDoc>('audit_logs'),
    inquiries:       db.collection<InquiryDoc>('inquiries'),
    otpResets:       db.collection<OtpResetDoc>('otp_resets'),
    vacancies:       db.collection<JobVacancyDoc>('job_vacancies'),
    companyTeam:     db.collection<CompanyTeamMemberDoc>('company_team'),
    companyBranches: db.collection<CompanyBranchDoc>('company_branches'),
    jobApplications: db.collection<JobApplicationDoc>('job_applications'),
  };
}

// ── Audit logging ─────────────────────────────────────────────────────────────

export async function auditLog(
  actorId: string,
  actorEmail: string,
  actorRole: UserRole,
  action: string,
  targetType?: string,
  targetId?: string,
  details?: Record<string, unknown>,
) {
  try {
    const { db } = await getDatabase();
    await db.collection<AuditLogDoc>('audit_logs').insertOne({
      actorId, actorEmail, actorRole, action, targetType, targetId, details,
      createdAt: new Date(),
    });
  } catch { /* non-critical — don't fail the request */ }
}
