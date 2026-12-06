import { Restaurant } from '../data/restaurants';

type SearchLocation =
  | { latitude: number; longitude: number }
  | { location: string };

type SearchParams = SearchLocation & { openNow?: boolean };

// Calling Google Places straight from a browser would expose the API key to
// anyone who opens the page, so web needs a small backend first (not built yet). FindRestaurantsScreen / RestaurantDetailScreen catch
// this and fall back to whatever sample/known data they already have.
export async function searchRestaurants(_params: SearchParams): Promise<Restaurant[]> {
  throw new Error('Live restaurant search is not available on web.');
}

export async function getRestaurantDetails(_id: string): Promise<Restaurant> {
  throw new Error('Live restaurant details are not available on web.');
}
