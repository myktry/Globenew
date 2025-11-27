import { getGameSettings, updateGameSettings } from '../../lib/db.js';

export async function GET() {
  try {
    const settings = getGameSettings();
    return Response.json(settings || { rounds: 5, attempts: 3 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    
    const currentSettings = getGameSettings();
    const rounds = typeof body.rounds === 'number' && body.rounds > 0 ? body.rounds : currentSettings.rounds;
    const attempts = typeof body.attempts === 'number' && body.attempts > 0 ? body.attempts : currentSettings.attempts;
    
    updateGameSettings(rounds, attempts);
    const updatedSettings = getGameSettings();
    
    return Response.json(updatedSettings);
  } catch (error) {
    return Response.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
