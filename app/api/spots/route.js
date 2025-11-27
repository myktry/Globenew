import { getAllTouristSpots, getTouristSpotsByCountry, createTouristSpot } from '../../lib/db.js';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const country = url.searchParams.get('country');

    if (country) {
      const countrySpots = getTouristSpotsByCountry(country);
      return Response.json(countrySpots);
    }

    const spots = getAllTouristSpots();
    return Response.json(spots);
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch tourist spots' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { country, name, description, image } = await request.json();

    if (!country || !name) {
      return Response.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const result = createTouristSpot(country, name, description || '', image || '');
    const newSpot = {
      id: result.lastInsertRowid,
      country,
      name,
      description: description || '',
      image: image || '',
    };

    return Response.json(newSpot, { status: 201 });
  } catch (error) {
    return Response.json(
      { message: 'Failed to add tourist spot' },
      { status: 500 }
    );
  }
}
