// Admin Authentication - Server-side sessions (no cookies)
import { db } from './db';
import { randomBytes, createHash } from 'crypto';

const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export interface AdminSession {
  id: string;
  token: string;
  adminId: string;
  expiresAt: Date;
}

export interface AdminUser {
  id: string;
  username: string;
}

// Hash password with SHA-256
export function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

// Generate random token
export function generateToken(): string {
  return randomBytes(32).toString('hex');
}

// Verify password
export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// Create admin session
export async function createAdminSession(adminId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION);
  
  await db.adminSession.create({
    data: {
      token,
      adminId,
      expiresAt,
    },
  });
  
  return { token, expiresAt };
}

// Validate admin session
export async function validateAdminSession(token: string): Promise<AdminUser | null> {
  if (!token) return null;
  
  const session = await db.adminSession.findUnique({
    where: { token },
    include: { admin: true },
  });
  
  if (!session || session.expiresAt < new Date()) {
    // Clean up expired session
    if (session) {
      await db.adminSession.delete({ where: { id: session.id } });
    }
    return null;
  }
  
  return { id: session.admin.id, username: session.admin.username };
}

// Delete admin session (logout)
export async function deleteAdminSession(token: string): Promise<void> {
  if (token) {
    await db.adminSession.deleteMany({ where: { token } });
  }
}

// Clean up expired sessions
export async function cleanupExpiredSessions(): Promise<void> {
  await db.adminSession.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });
}

// Initialize default admin if not exists
export async function initializeDefaultAdmin(): Promise<void> {
  const adminExists = await db.admin.findFirst();
  
  if (!adminExists) {
    await db.admin.create({
      data: {
        username: 'WPadmin',
        passwordHash: hashPassword('mi230991MI+-'),
      },
    });
    console.log('Default admin created: WPadmin');
  }
}

// User Session for ratings (anonymous)
export async function getOrCreateUserSession(token?: string): Promise<string> {
  if (token) {
    const session = await db.userSession.findUnique({ where: { token } });
    if (session && session.expiresAt > new Date()) {
      return token;
    }
    if (session) {
      await db.userSession.delete({ where: { token } });
    }
  }
  
  const newToken = generateToken();
  const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
  
  await db.userSession.create({
    data: {
      token: newToken,
      expiresAt,
    },
  });
  
  return newToken;
}

// Get user settings
export async function getUserSettings(token: string): Promise<Record<string, unknown>> {
  const session = await db.userSession.findUnique({ where: { token } });
  if (session?.settings) {
    return JSON.parse(session.settings);
  }
  return {};
}

// Update user settings
export async function updateUserSettings(token: string, settings: Record<string, unknown>): Promise<void> {
  await db.userSession.update({
    where: { token },
    data: { settings: JSON.stringify(settings) },
  });
}
