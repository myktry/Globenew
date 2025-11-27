import { deleteSession } from '../../lib/db.js';

export async function POST(request) {
  try {
    // Get session ID from cookie
    const sessionId = request.cookies.get('session_id')?.value;
    
    // Delete session from database
    if (sessionId) {
      deleteSession(sessionId);
    }

    // Clear cookie
    const response = new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': 'session_id=; HttpOnly; SameSite=Lax; Max-Age=0; Path=/; Secure',
      },
    });

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return Response.json({ error: 'Logout failed' }, { status: 500 });
  }
}
