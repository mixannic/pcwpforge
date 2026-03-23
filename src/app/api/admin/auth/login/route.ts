import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { 
  hashPassword, 
  verifyPassword, 
  createAdminSession,
  initializeDefaultAdmin 
} from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Initialize default admin if not exists
    await initializeDefaultAdmin();
    
    const body = await request.json();
    const { username, password } = body;
    
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }
    
    // Find admin by username
    const admin = await db.admin.findUnique({
      where: { username },
    });
    
    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }
    
    // Verify password
    if (!verifyPassword(password, admin.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }
    
    // Create session
    const { token, expiresAt } = await createAdminSession(admin.id);
    
    return NextResponse.json({
      success: true,
      token,
      expiresAt: expiresAt.toISOString(),
      admin: {
        id: admin.id,
        username: admin.username,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
