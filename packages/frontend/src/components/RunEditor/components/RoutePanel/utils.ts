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

const sampleCoordinates = (
  coordinates: RouteCoordinates[],
  maxCount: number,
): RouteCoordinates[] => {
  if (coordinates.length <= maxCount) {
    return coordinates;
  }

  const sampled: RouteCoordinates[] = [];
  const lastIndex = coordinates.length - 1;
  let previousIndex = -1;

  for (let i = 0; i < maxCount; i++) {
    const index = Math.round((i * lastIndex) / (maxCount - 1));
    if (index !== previousIndex) {
      sampled.push(coordinates[index]);
      previousIndex = index;
    }
  }

  return sampled;
};

const MAX_COORDINATES_PER_KILOMETER = 100;

const downsampleCoordinatesByKilometer = (
  coordinates: RouteCoordinates[],
): RouteCoordinates[] => {
  if (coordinates.length <= MAX_COORDINATES_PER_KILOMETER) {
    return coordinates;
  }

  const kilometers: RouteCoordinates[][] = [];
  let currentKilometer = -1;

  for (const coordinate of coordinates) {
    const kilometer = Math.floor(coordinate.distance ?? 0);

    if (kilometer !== currentKilometer) {
      kilometers.push([]);
      currentKilometer = kilometer;
    }

    kilometers[kilometers.length - 1].push(coordinate);
  }

  return kilometers.flatMap((kilometerCoordinates) =>
    sampleCoordinates(kilometerCoordinates, MAX_COORDINATES_PER_KILOMETER),
  );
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

  const downsampledCoordinates = downsampleCoordinatesByKilometer(coordinates);

  downsampledCoordinates[0].isControlPoint = true;
  downsampledCoordinates[downsampledCoordinates.length - 1].isControlPoint =
    true;

  let nextKilometer = 1;
  for (let i = 1; i < downsampledCoordinates.length; i++) {
    const prevDistance = downsampledCoordinates[i - 1].distance ?? 0;
    const distance = downsampledCoordinates[i].distance ?? 0;

    while (nextKilometer <= distance) {
      const closestIndex =
        distance - nextKilometer < nextKilometer - prevDistance ? i : i - 1;
      downsampledCoordinates[closestIndex].isControlPoint = true;
      nextKilometer++;
    }
  }

  return {
    boundingBox: getBoundingBox(downsampledCoordinates),
    coordinates: downsampledCoordinates,
    distance: roundNumber(cumulativeDistance, DISTANCE_DECIMALS),
    elevationStats: getElevationStats(downsampledCoordinates),
  };
};
