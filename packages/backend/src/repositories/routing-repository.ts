import type { Coordinates, DirectionsResponse } from '../types/index.js';
import { roundNumber } from '../utils/index.js';
import { ELEVATION_DECIMALS } from '../config/constants.js';

const MAPBOX_DIRECTIONS_BASE_URL =
  'https://api.mapbox.com/directions/v5/mapbox';
const GOOGLE_ELEVATION_BASE_URL =
  'https://maps.googleapis.com/maps/api/elevation/json';
const ELEVATION_BATCH_SIZE = 100;

export class RoutingRepository {
  async getRouteBetweenPoints({
    startPoint,
    endPoint,
    mode,
  }: {
    startPoint: Coordinates;
    endPoint: Coordinates;
    mode: 'driving' | 'walking';
  }): Promise<DirectionsResponse> {
    const response = await fetch(
      `${MAPBOX_DIRECTIONS_BASE_URL}/${mode}/${startPoint.lng},${startPoint.lat};${endPoint.lng},${endPoint.lat}?geometries=geojson&overview=full&access_token=${process.env.MAPBOX_ACCESS_TOKEN}`,
    );
    return await response.json();
  }

  async getRouteElevations(coordinates: Coordinates[]): Promise<number[]> {
    const batches: Coordinates[][] = [];
    for (let i = 0; i < coordinates.length; i += ELEVATION_BATCH_SIZE) {
      batches.push(coordinates.slice(i, i + ELEVATION_BATCH_SIZE));
    }

    const elevationBatches = await Promise.all(
      batches.map(async (batch) => {
        const locations = batch
          .map((coordinate) => `${coordinate.lat},${coordinate.lng}`)
          .join('|');

        const response = await fetch(
          `${GOOGLE_ELEVATION_BASE_URL}?locations=${locations}&key=${process.env.GOOGLE_MAPS_API_KEY}`,
        );
        const data = (await response.json()) as {
          results: { elevation: number }[];
        };
        return data.results.map((r) =>
          roundNumber(r.elevation, ELEVATION_DECIMALS),
        );
      }),
    );

    return elevationBatches.flat();
  }
}

export const routingRepository = new RoutingRepository();
