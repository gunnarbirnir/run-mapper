import { routingRepository } from '../repositories/routing-repository.js';
import type {
  Coordinates,
  RouteData,
  CoordinatesWithId,
  RouteCoordinates,
} from '../types/index.js';
import {
  sanitizeRouteBetweenPoints,
  sanitizeRouteData,
} from '../utils/sanitize.js';

export class RoutingService {
  async getRouteBetweenPoints(params: {
    startPoint: Coordinates;
    endPoint: Coordinates;
    mode: 'driving' | 'walking';
  }): Promise<CoordinatesWithId[]> {
    const routePromises = [routingRepository.getRouteBetweenPoints(params)];

    if (params.mode === 'driving') {
      // Try the other direction if the main one is against traffic
      routePromises.push(
        routingRepository.getRouteBetweenPoints({
          startPoint: params.endPoint,
          endPoint: params.startPoint,
          mode: 'driving',
        }),
      );
    }

    const routeResponses = await Promise.all(routePromises);
    const reverseRouteIsShorter =
      routeResponses.length > 1 &&
      routeResponses[1].routes[0].distance <
        routeResponses[0].routes[0].distance;
    const routeBetweenPoints = reverseRouteIsShorter
      ? routeResponses[1]
      : routeResponses[0];

    return sanitizeRouteBetweenPoints(
      routeBetweenPoints,
      reverseRouteIsShorter,
    );
  }

  async getRouteData(coordinates: RouteCoordinates[]): Promise<RouteData> {
    const elevationCoordinates = [];
    const elevationIndices = [];

    for (let i = 0; i < coordinates.length; i++) {
      const coordinate = coordinates[i];
      if (coordinate.elevation === undefined) {
        elevationCoordinates.push(coordinate);
        elevationIndices.push(i);
      }
    }

    const routeElevations =
      elevationCoordinates.length > 0
        ? await routingRepository.getRouteElevations(elevationCoordinates)
        : [];

    return sanitizeRouteData(coordinates, routeElevations, elevationIndices);
  }
}

export const routingService = new RoutingService();
