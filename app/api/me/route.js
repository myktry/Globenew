import { getSession, cleanExpiredSessions } from '../../lib/db.js';

export async function GET(request) {
  try {
    // Clean up expired sessions periodically
    cleanExpiredSessions();

    // Get session ID from cookie
    const sessionId = request.cookies.get('session_id')?.value;
    
    if (!sessionId) {
      return Response.json(
        { loggedIn: false },
        { status: 401 }
      );
    }

    // Verify session in database
    const session = getSession(sessionId);
    
    if (!session) {
      return Response.json(
        { loggedIn: false },
        { status: 401 }
      );
    }

    return Response.json({
      loggedIn: true,
      user: {
        username: session.username,
        role: 'admin',
      },
    });
  } catch (error) {
    console.error('Auth check error:', error);
    return Response.json(
      { loggedIn: false },
      { status: 500 }
    );
  }
}
