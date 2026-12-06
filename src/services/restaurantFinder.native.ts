import { Restaurant, RestaurantTag } from '../data/restaurants';

export type SearchLocation =
  | { latitude: number; longitude: number }
  | { location: string };

type SearchParams = SearchLocation & { openNow?: boolean };

// The shape of one place in Foursquare's answer (only the fields we ask for).
type FoursquarePlace = {
  fsq_place_id: string;
  name: string;
  latitude: number;
  longitude: number;
  distance?: number;
  location?: { formatted_address?: string; address?: string; locality?: string; region?: string };
  categories?: { name: string }[];
  tel?: string;
};

const BASE_URL = 'https://places-api.foursquare.com';
const API_VERSION = '2025-06-17';
const METERS_PER_MILE = 1609.344;

// Only "Pro" fields — these are covered by Foursquare's free monthly calls.
// Rating, photos, price and hours are "Premium" fields that cost extra, so we
// don't ask for them.
const FIELDS = 'fsq_place_id,name,latitude,longitude,distance,location,categories,tel';

function requireApiKey() {
  const apiKey = process.env.EXPO_PUBLIC_FOURSQUARE_API_KEY;
  if (!apiKey) {
    throw new Error(
      'No Foursquare API key found. Add EXPO_PUBLIC_FOURSQUARE_API_KEY to .env.local and restart the app.'
    );
  }
  return apiKey;
}

function foursquareHeaders(apiKey: string) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'X-Places-Api-Version': API_VERSION,
    Accept: 'application/json',
  };
}

// Turns Foursquare's place into the Restaurant shape the screens already use.
function mapPlaceToRestaurant(place: FoursquarePlace): Restaurant {
  const categoryNames = (place.categories ?? []).map((category) => category.name.toLowerCase());
  const tags: RestaurantTag[] = [];
  if (categoryNames.some((name) => name.includes('vegan'))) tags.push('Vegan');
  if (categoryNames.some((name) => name.includes('vegetarian'))) tags.push('Vegetarian');

  const location = place.location;
  const address =
    location?.formatted_address ??
    [location?.address, location?.locality, location?.region].filter(Boolean).join(', ');

  return {
    id: place.fsq_place_id,
    name: place.name,
    tags: tags.length > 0 ? tags : ['Vegetarian'],
    rating: 0, // not included on Foursquare's free plan
    reviewCount: 0,
    distanceMiles:
      typeof place.distance === 'number'
        ? Math.round((place.distance / METERS_PER_MILE) * 10) / 10
        : 0,
    isOpenNow: true, // hours are a paid field, so we can't know
    latitude: place.latitude,
    longitude: place.longitude,
    address: address || undefined,
    phone: place.tel,
  };
}

async function readError(response: Response) {
  return new Error(`Foursquare request failed (${response.status}).`);
}

// Native only — the web build uses restaurantFinder.web.ts. The key lives in
// EXPO_PUBLIC_FOURSQUARE_API_KEY (gitignored .env.local).
//
// Accepts either device coordinates or a typed place ("Chicago, IL") —
// Foursquare finds the city itself via the `near` parameter.
export async function searchRestaurants(searchParams: SearchParams): Promise<Restaurant[]> {
  const apiKey = requireApiKey();

  const params = new URLSearchParams({
    query: 'vegetarian',
    limit: '20',
    fields: FIELDS,
  });
  if ('location' in searchParams) {
    params.set('near', searchParams.location);
  } else {
    params.set('ll', `${searchParams.latitude},${searchParams.longitude}`);
  }
  if (searchParams.openNow) params.set('open_now', 'true');

  const response = await fetch(`${BASE_URL}/places/search?${params.toString()}`, {
    headers: foursquareHeaders(apiKey),
  });
  if (!response.ok) throw await readError(response);

  const data = (await response.json()) as { results?: FoursquarePlace[] };
  return (data.results ?? []).map(mapPlaceToRestaurant);
}

// Fetches one place's details when a restaurant is opened.
export async function getRestaurantDetails(id: string): Promise<Restaurant> {
  const apiKey = requireApiKey();

  const response = await fetch(
    `${BASE_URL}/places/${encodeURIComponent(id)}?fields=${FIELDS}`,
    { headers: foursquareHeaders(apiKey) }
  );
  if (!response.ok) throw await readError(response);

  const place = (await response.json()) as FoursquarePlace;
  return mapPlaceToRestaurant(place);
}
