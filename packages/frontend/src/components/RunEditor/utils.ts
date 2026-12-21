import type {
  PointOfInterest,
  PublicRoute,
  Waypoint,
  BoundingBox,
} from '~/types';
import { generateId } from '~/utils';
import { getBoundingBox } from '~/utils/route';

export const getInitialBoundingBox = ({
  routes,
  pointsOfInterest,
  defaultRouteId,
}: {
  routes: PublicRoute[];
  pointsOfInterest: PointOfInterest[];
  defaultRouteId: string | undefined;
}): BoundingBox | undefined => {
  if (routes.length) {
    if (defaultRouteId) {
      const defaultRoute = routes.find((route) => route.id === defaultRouteId);
      if (defaultRoute) {
        return defaultRoute.boundingBox;
      }
      return routes[0].boundingBox;
    }
  }

  if (pointsOfInterest.length) {
    return getBoundingBox(pointsOfInterest.map((poi) => poi.coordinates));
  }

  return undefined;
};

export const getStartAndEndWaypoints = (): Waypoint[] => {
  return [
    {
      id: generateId(),
      type: 'start',
      name: 'Start',
      coordinates: { lat: 0, lng: 0 },
      position: 0,
    },
    {
      id: generateId(),
      type: 'end',
      name: 'End',
      coordinates: { lat: 0, lng: 0 },
      position: 0,
    },
  ];
};

export const isUnchangedDefaultWaypoints = (waypoints: Waypoint[]) => {
  return (
    waypoints.length === 0 ||
    (waypoints.length === 2 &&
      waypoints[0].type === 'start' &&
      waypoints[1].type === 'end' &&
      waypoints[0].name === 'Start' &&
      waypoints[1].name === 'End' &&
      !waypoints[0].description &&
      !waypoints[1].description &&
      !waypoints[0].amenities?.length &&
      !waypoints[1].amenities?.length)
  );
};

export const sortWaypoints = (a: Waypoint, b: Waypoint) => {
  const getSortValue = (w: Waypoint) => {
    return {
      primary:
        w.type === 'start' ? 0 : w.type === 'end' ? Infinity : w.position || 0,
      secondary: w.type === 'start' ? -1 : w.type === 'end' ? 1 : 0,
    };
  };
  const aValue = getSortValue(a);
  const bValue = getSortValue(b);

  if (aValue.primary === bValue.primary) {
    return aValue.secondary - bValue.secondary;
  }
  return aValue.primary - bValue.primary;
};
