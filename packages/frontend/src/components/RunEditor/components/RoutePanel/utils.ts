import {
  COORDINATES_DECIMALS,
  DISTANCE_DECIMALS,
  ELEVATION_DECIMALS,
} from '~/constants';
import type { RouteCoordinates, RouteData } from '~/types';
import { generateId, roundNumber } from '~/utils';
import {
  getBoundingBox,
  getElevationStats,
  haversineDistance,
} from '~/utils/route';

const parseGpxPoints = (gpx: string): Element[] => {
  const doc = new DOMParser().parseFromString(gpx, 'application/xml');

  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('Invalid GPX file');
  }

  const trackPoints = Array.from(doc.getElementsByTagName('trkpt'));
  if (trackPoints.length > 0) {
    return trackPoints;
  }

  return Array.from(doc.getElementsByTagName('rtept'));
};

export const processGpxFile = async (file: File): Promise<RouteData> => {
  const points = parseGpxPoints(await file.text());

  const coordinates: RouteCoordinates[] = [];
  let cumulativeDistance = 0;

  for (const point of points) {
    const lat = parseFloat(point.getAttribute('lat') ?? '');
    const lng = parseFloat(point.getAttribute('lon') ?? '');

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      continue;
    }

    const eleText = point.getElementsByTagName('ele')[0]?.textContent;
    const elevation = eleText ? parseFloat(eleText) : NaN;

    const previous = coordinates[coordinates.length - 1];
    if (previous) {
      cumulativeDistance += haversineDistance(previous, { lat, lng });
    }

    coordinates.push({
      id: generateId(),
      lat: roundNumber(lat, COORDINATES_DECIMALS),
      lng: roundNumber(lng, COORDINATES_DECIMALS),
      elevation: Number.isNaN(elevation)
        ? undefined
        : roundNumber(elevation, ELEVATION_DECIMALS),
      distance: roundNumber(cumulativeDistance, DISTANCE_DECIMALS),
      isControlPoint: false,
    });
  }

  if (coordinates.length === 0) {
    throw new Error('GPX file contains no coordinates');
  }

  coordinates[0].isControlPoint = true;
  coordinates[coordinates.length - 1].isControlPoint = true;

  let nextKilometer = 1;
  for (let i = 1; i < coordinates.length; i++) {
    const prevDistance = coordinates[i - 1].distance ?? 0;
    const distance = coordinates[i].distance ?? 0;

    while (nextKilometer <= distance) {
      const closestIndex =
        distance - nextKilometer < nextKilometer - prevDistance ? i : i - 1;
      coordinates[closestIndex].isControlPoint = true;
      nextKilometer++;
    }
  }

  return {
    boundingBox: getBoundingBox(coordinates),
    coordinates,
    distance: roundNumber(cumulativeDistance, DISTANCE_DECIMALS),
    elevationStats: getElevationStats(coordinates),
  };
};
