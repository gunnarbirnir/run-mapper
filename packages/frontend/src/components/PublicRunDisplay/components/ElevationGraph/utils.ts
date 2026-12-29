import { ELEVATION_DECIMALS } from '~/constants';
import type { RouteCoordinates } from '~/types';
import { roundNumber } from '~/utils';

type ElevationGraphPoint = { value: number; distance: number };

// Average nearby samples so DEM noise does not show up as a jagged line
const ELEVATION_SMOOTHING_RADIUS_KM = 0.05;

const smoothElevationValues = (
  data: ElevationGraphPoint[],
): ElevationGraphPoint[] => {
  if (data.length < 3) {
    return data;
  }

  return data.map((point, index) => {
    let sum = 0;
    let count = 0;

    for (let i = index; i >= 0; i--) {
      if (point.distance - data[i].distance > ELEVATION_SMOOTHING_RADIUS_KM) {
        break;
      }
      sum += data[i].value;
      count++;
    }

    for (let i = index + 1; i < data.length; i++) {
      if (data[i].distance - point.distance > ELEVATION_SMOOTHING_RADIUS_KM) {
        break;
      }
      sum += data[i].value;
      count++;
    }

    return {
      ...point,
      value: roundNumber(sum / count, ELEVATION_DECIMALS),
    };
  });
};

export const getElevationGraphData = (
  coordinates: RouteCoordinates[],
): ElevationGraphPoint[] => {
  if (coordinates.length === 0) {
    return [];
  }

  const elevationData: ElevationGraphPoint[] = [];
  let currentKm = 0;
  let closestIndex = 0;
  let closestDiff = Infinity;

  // Round to whole number so x-axis labels look better
  const updateClosestDistance = (updatedKm?: number) => {
    elevationData[closestIndex].distance = currentKm;
    if (updatedKm) {
      currentKm = updatedKm;
      closestDiff = Infinity;
    }
  };

  coordinates.forEach((coord, index) => {
    const distance = coord.distance ?? 0;
    const roundedKm = Math.round(distance);
    if (roundedKm !== currentKm) {
      updateClosestDistance(roundedKm);
    }

    const diffFromCurrent = Math.abs(distance - currentKm);
    if (diffFromCurrent < closestDiff) {
      closestDiff = diffFromCurrent;
      closestIndex = index;
    }

    elevationData.push({ value: coord.elevation ?? 0, distance });
  });

  if (currentKm < elevationData[elevationData.length - 1].distance) {
    updateClosestDistance();
  }

  return smoothElevationValues(elevationData);
};

export const getActiveIndexValue = (
  activeIndex: string | number | null | undefined,
) => {
  if (activeIndex === null || activeIndex === undefined) {
    return null;
  }
  return typeof activeIndex === 'number' ? activeIndex : parseInt(activeIndex);
};
