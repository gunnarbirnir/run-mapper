import type { RouteCoordinates } from '~/types';
import { roundNumber } from '~/utils';
import { useWindowDimensions } from '~/hooks/useWindowDimensions';

import { useElevationGraphHeight } from '../../hooks/useElevationGraphHeight';

interface UseGraphTicksProps {
  isExpanded: boolean;
  coordinates: RouteCoordinates[];
  maxElevation: number;
  minElevation: number;
}

const MIN_X_TICK_WIDTH = 80;
// Not quite accurate because graph height applies to ticks as well
const MIN_Y_TICK_HEIGHT = 40;

export const useGraphTicks = ({
  isExpanded,
  coordinates,
  maxElevation,
  minElevation,
}: UseGraphTicksProps) => {
  const { width: windowWidth } = useWindowDimensions();
  const { height: graphHeight } = useElevationGraphHeight(isExpanded);
  const lastDistance =
    coordinates.length > 0
      ? (coordinates[coordinates.length - 1].distance ?? 0)
      : 0;
  const lastKm = Math.ceil(lastDistance);
  const maxXSections = Math.max(1, Math.floor(windowWidth / MIN_X_TICK_WIDTH));
  const xTickStep = Math.max(1, Math.ceil(lastKm / maxXSections));

  let xTicks: number[] = [];
  for (let tick = xTickStep; tick < lastKm; tick += xTickStep) {
    xTicks.push(tick);
  }
  // When distance is less than 1 km
  xTicks = xTicks.length > 0 ? xTicks : [roundNumber(lastDistance / 2, 1)];

  const yRoundingAmount = maxElevation - minElevation > 50 ? 10 : 5;
  let yMax = Math.ceil(maxElevation / yRoundingAmount) * yRoundingAmount;
  let yMin = Math.floor(minElevation / yRoundingAmount) * yRoundingAmount;
  yMax = yMax < 0 ? 0 : yMax;
  yMin = yMin < 0 ? yMin : 0;

  const yRange = yMax - yMin;
  const maxYSections = Math.max(1, Math.floor(graphHeight / MIN_Y_TICK_HEIGHT));
  const minYTickStep = yRange / maxYSections;

  // Find appropriate tick step (5, 10, or multiple of 10)
  let yTickStep: number;
  if (minYTickStep <= 5) {
    yTickStep = 5;
  } else if (minYTickStep <= 10) {
    yTickStep = 10;
  } else {
    yTickStep = Math.ceil(minYTickStep / 10) * 10;
  }

  let yTicks: number[] = [];
  for (let tick = 0; tick >= yMin; tick -= yTickStep) {
    yTicks.unshift(tick);
  }
  for (let tick = yTickStep; tick <= yMax; tick += yTickStep) {
    yTicks.push(tick);
  }
  yTicks = yTicks.length >= 2 ? yTicks : [0, 5];
  let yRefLines = yTicks.includes(yMin) ? yTicks : [yMin, ...yTicks];
  yRefLines = yRefLines.includes(yMax) ? yRefLines : [...yRefLines, yMax];

  return {
    xTicks,
    xRefLines: [...xTicks, lastDistance],
    yTicks,
    yRefLines: yRefLines,
    yDomain: [yRefLines[0], yRefLines[yRefLines.length - 1]],
  };
};
