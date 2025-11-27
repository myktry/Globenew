import { getAdminUser, createSession, deleteAllUserSessions } from '../../lib/db.js';

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    // Simple validation
    if (!username || !password) {
      return Response.json(
        { error: 'Username and password required' },
        { status: 400 }
      );
    }

    // Check credentials from database
    const user = getAdminUser(username);
    const isValid = user && user.password === password;

    if (!isValid) {
      return Response.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Delete any existing sessions for this user (optional: for single-session enforcement)
    // deleteAllUserSessions(user.id);

    // Create new session
    const sessionId = createSession(user.id);

    // Set secure HttpOnly cookie with session ID
    const response = new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': `session_id=${sessionId}; HttpOnly; SameSite=Lax; Max-Age=86400; Path=/; Secure`,
      },
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return Response.json({ error: 'Login failed', details: error.message }, { status: 500 });
  }
}
