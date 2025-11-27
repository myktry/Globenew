import { getAdminUser, deleteAllUserSessions } from '../../lib/db.js';
import Database from 'better-sqlite3';
import { join } from 'path';

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return Response.json(
        { success: false, message: 'Username and password required' },
        { status: 400 }
      );
    }

    // Get current session to verify admin is logged in
    const sessionId = request.cookies.get('session_id')?.value;
    if (!sessionId) {
      return Response.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Update admin credentials in database
    const dbPath = join(process.cwd(), 'data.db');
    const db = new Database(dbPath);
    
    try {
      // Get the admin user ID
      const admin = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin');
      
      if (admin) {
        // Update existing admin
        db.prepare('UPDATE admin_users SET username = ?, password = ? WHERE id = ?')
          .run(username, password, admin.id);
        
        // Delete all sessions for this admin to force re-login
        deleteAllUserSessions(admin.id);
      } else {
        // Create new admin if none exists
        db.prepare('INSERT INTO admin_users (username, password) VALUES (?, ?)')
          .run(username, password);
      }
      
      db.close();
      
      // Clear the current session cookie
      const response = new Response(JSON.stringify({ 
        success: true, 
        message: 'Admin credentials updated. Please login with new credentials.' 
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': 'session_id=; HttpOnly; SameSite=Lax; Max-Age=0; Path=/; Secure',
        },
      });
      
      return response;
    } finally {
      if (db && db.open) {
        db.close();
      }
    }
  } catch (error) {
    console.error('Error updating admin account:', error);
    return Response.json(
      { success: false, message: 'Failed to update admin account' },
      { status: 500 }
    );
  }
}
