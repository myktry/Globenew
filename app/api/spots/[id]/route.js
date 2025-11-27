import { getTouristSpotById, updateTouristSpot as updateSpotInDb, deleteTouristSpot as deleteSpotInDb } from '../../../lib/db.js';

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const { country, name, description, image } = await request.json();
    
    if (!name || !country) {
      return Response.json(
        { message: 'Name and country are required' },
        { status: 400 }
      );
    }
    
    const spotId = parseInt(id);
    const spot = getTouristSpotById(spotId);
    
    if (!spot) {
      return Response.json(
        { message: 'Tourist spot not found' },
        { status: 404 }
      );
    }
    
    updateSpotInDb(spotId, country, name, description || '', image || '');
    const updatedSpot = getTouristSpotById(spotId);
    
    return Response.json(updatedSpot);
  } catch (error) {
    return Response.json(
      { message: 'Failed to update tourist spot' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const spotId = parseInt(id);
    
    const existing = getTouristSpotById(spotId);
    if (!existing) {
      return Response.json(
        { message: 'Tourist spot not found' },
        { status: 404 }
      );
    }
    
    const result = deleteSpotInDb(spotId);
    const success = result.changes > 0;
    
    if (!success) {
      return Response.json(
        { message: 'Failed to delete tourist spot' },
        { status: 500 }
      );
    }
    
    return Response.json({ success: true, message: 'Tourist spot deleted' });
  } catch (error) {
    return Response.json(
      { message: 'Failed to delete tourist spot' },
      { status: 500 }
    );
  }
}
