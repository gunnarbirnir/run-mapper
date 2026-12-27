import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import type {
  CoordinatesWithId,
  RouteCoordinates,
  ApiResponse,
  RouteData,
  PublicRoute,
  RoutingMode,
} from '~/types';
import { api } from '~/service';

interface UseActiveRouteProps {
  panelIsOpen: boolean;
  currentEditRoute: PublicRoute | undefined;
  routingMode: RoutingMode | null;
}

const getSegmentIdentifier = (
  previousPoint: RouteCoordinates,
  point: RouteCoordinates,
) => {
  return `${previousPoint.lat};${previousPoint.lng}-${point.lat};${point.lng}`;
};

const getUpdatedCachedRoutes = (activeRouteCoordinates: RouteCoordinates[]) => {
  const updatedCachedRoutes: Record<string, RouteCoordinates[]> = {};
  let segmentCoordinates: RouteCoordinates[] = [];
  let previousControlPoint: RouteCoordinates | null = null;

  for (const coord of activeRouteCoordinates) {
    if (coord.isControlPoint) {
      if (previousControlPoint) {
        const segmentIdentifier = getSegmentIdentifier(
          previousControlPoint,
          coord,
        );
        updatedCachedRoutes[segmentIdentifier] = segmentCoordinates;
        segmentCoordinates = [];
      }
      previousControlPoint = coord;
    } else {
      segmentCoordinates.push(coord);
    }
  }

  return updatedCachedRoutes;
};

export const useActiveRoute = ({
  panelIsOpen,
  currentEditRoute,
  routingMode,
}: UseActiveRouteProps) => {
  const queryClient = useQueryClient();
  const cachedRouteBetweenPointsRef = useRef<
    Record<string, RouteCoordinates[]>
  >({});
  const activeRouteControlPointsRef = useRef<RouteCoordinates[]>([]);
  const routeEditId = currentEditRoute?.id;

  const [activeRouteCoordinates, setActiveRouteCoordinates] = useState<
    RouteCoordinates[]
  >([]);
  const [activeRouteControlPoints, setActiveRouteControlPoints] = useState<
    RouteCoordinates[]
  >([]);
  const [isEditingRouteCoordinates, setIsEditingRouteCoordinates] =
    useState(false);
  const [routeHasBeenEdited, setRouteHasBeenEdited] = useState(false);
  const [selectedRoutePoint, setSelectedRoutePoint] = useState<string | null>(
    null,
  );
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [isLoadingRouteBetweenPoints, setIsLoadingRouteBetweenPoints] =
    useState(false);
  const [isLoadingRouteData, setIsLoadingRouteData] = useState(false);
  const [coordinatesError, setCoordinatesError] = useState<Error | null>(null);
  const [routeDataError, setRouteDataError] = useState<Error | null>(null);
  // To prevent render of in-between states
  const [isProcessingRouteUpdates, setIsProcessingRouteUpdates] =
    useState(false);

  const activeRouteCoordinatesValue = useMemo(
    () =>
      !isEditingRouteCoordinates &&
      !isProcessingRouteUpdates &&
      !isLoadingRouteData &&
      routeData?.coordinates
        ? routeData.coordinates
        : activeRouteCoordinates,
    [
      activeRouteCoordinates,
      isEditingRouteCoordinates,
      isProcessingRouteUpdates,
      isLoadingRouteData,
      routeData,
    ],
  );

  const resetActiveRoute = useCallback(() => {
    setActiveRouteCoordinates([]);
    setActiveRouteControlPoints([]);
    setSelectedRoutePoint(null);
    setIsEditingRouteCoordinates(false);
    setRouteData(null);
    setIsLoadingRouteBetweenPoints(false);
    setIsLoadingRouteData(false);
    setCoordinatesError(null);
    setRouteDataError(null);
    setRouteHasBeenEdited(false);
    cachedRouteBetweenPointsRef.current = {};
  }, []);

  const fetchRouteBetweenPoints = useCallback(
    (params: {
      startLat: number;
      startLng: number;
      endLat: number;
      endLng: number;
      mode: RoutingMode;
    }) => {
      const searchParams = new URLSearchParams({
        startLat: String(params.startLat),
        startLng: String(params.startLng),
        endLat: String(params.endLat),
        endLng: String(params.endLng),
        mode: params.mode,
      });

      return queryClient.fetchQuery<ApiResponse<CoordinatesWithId[]>>({
        queryKey: ['route-between-points', params],
        staleTime: 60_000 * 10, // 10 minutes
        queryFn: () =>
          api.get(`/routing/route-between-points?${searchParams.toString()}`),
      });
    },
    [queryClient],
  );

  const fetchRouteData = useCallback(
    (coordinates: RouteCoordinates[]) => {
      return queryClient.fetchQuery<ApiResponse<RouteData>>({
        queryKey: ['route-data', coordinates],
        staleTime: 60_000, // 1 minute
        queryFn: () => api.post('/routing/route-data', { coordinates }),
      });
    },
    [queryClient],
  );

  const handleGpxUpload = useCallback(
    (gpxRouteData: RouteData) => {
      resetActiveRoute();
      setActiveRouteCoordinates(gpxRouteData.coordinates);
      setActiveRouteControlPoints(
        gpxRouteData.coordinates.filter((coord) => coord.isControlPoint),
      );
      setRouteData(gpxRouteData);
    },
    [resetActiveRoute],
  );

  useEffect(() => {
    if (!panelIsOpen) {
      resetActiveRoute();
    }
  }, [panelIsOpen, resetActiveRoute]);

  useEffect(() => {
    if (isEditingRouteCoordinates) {
      setIsProcessingRouteUpdates(true);
    }
  }, [isEditingRouteCoordinates]);

  useEffect(() => {
    resetActiveRoute();

    if (!currentEditRoute) {
      return;
    }

    const currentEditRouteCoordinates = currentEditRoute.coordinates;
    const currentEditRouteControlPoints = currentEditRouteCoordinates.filter(
      (coord) => coord.isControlPoint,
    );

    setRouteData(currentEditRoute);
    setActiveRouteCoordinates(currentEditRouteCoordinates);
    setActiveRouteControlPoints(currentEditRouteControlPoints);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeEditId, resetActiveRoute]);

  useEffect(() => {
    if (routeData) {
      // To get elevation data so it doesn't need to be fetched again
      cachedRouteBetweenPointsRef.current = getUpdatedCachedRoutes(
        routeData.coordinates,
      );
    }
  }, [routeData]);

  useEffect(() => {
    let hasBeenCancelled = false;

    const updateActiveRouteCoordinates = async () => {
      const updatedActiveRouteCoordinates: RouteCoordinates[] = [];
      const readFromCache: Record<string, boolean> = {};
      let previousPoint: RouteCoordinates | null = null;

      try {
        for (const point of activeRouteControlPoints) {
          // To prevent unnecessary network calls
          if (hasBeenCancelled) {
            return;
          }

          if (previousPoint) {
            const segmentIdentifier = getSegmentIdentifier(
              previousPoint,
              point,
            );
            const cachedRouteBetweenPoints =
              cachedRouteBetweenPointsRef.current[segmentIdentifier];
            readFromCache[segmentIdentifier] = true;

            if (cachedRouteBetweenPoints) {
              updatedActiveRouteCoordinates.push(...cachedRouteBetweenPoints);
            } else {
              if (routingMode) {
                setIsLoadingRouteBetweenPoints(true);
                setCoordinatesError(null);

                const { data: routeBetweenPoints } =
                  await fetchRouteBetweenPoints({
                    startLat: previousPoint.lat,
                    startLng: previousPoint.lng,
                    endLat: point.lat,
                    endLng: point.lng,
                    mode: routingMode,
                  });
                const formattedRouteBetweenPoints = routeBetweenPoints.map(
                  (coord) => ({
                    ...coord,
                    isControlPoint: false,
                  }),
                );

                updatedActiveRouteCoordinates.push(
                  ...formattedRouteBetweenPoints,
                );
                cachedRouteBetweenPointsRef.current[segmentIdentifier] =
                  formattedRouteBetweenPoints;
              } else {
                cachedRouteBetweenPointsRef.current[segmentIdentifier] = [];
              }
            }
          }

          updatedActiveRouteCoordinates.push({
            ...point,
            isControlPoint: true,
          });
          previousPoint = point;
        }

        if (!hasBeenCancelled) {
          setActiveRouteCoordinates(updatedActiveRouteCoordinates);
          activeRouteControlPointsRef.current = activeRouteControlPoints;
          // Remove unused cached entries, in case the same segment will be added again with a different mode
          cachedRouteBetweenPointsRef.current = Object.fromEntries(
            Object.entries(cachedRouteBetweenPointsRef.current).filter(
              ([key]) => readFromCache[key],
            ),
          ) as Record<string, RouteCoordinates[]>;
        }
      } catch {
        if (!hasBeenCancelled) {
          setActiveRouteControlPoints(activeRouteControlPointsRef.current);
          setCoordinatesError(
            new Error('Failed to update active route coordinates'),
          );
        }
      } finally {
        if (!hasBeenCancelled) {
          setIsLoadingRouteBetweenPoints(false);
        }
      }
    };

    updateActiveRouteCoordinates();

    return () => {
      hasBeenCancelled = true;
      setIsLoadingRouteBetweenPoints(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRouteControlPoints, fetchRouteBetweenPoints]);

  useEffect(() => {
    let hasBeenCancelled = false;

    const updateRouteData = async () => {
      if (isEditingRouteCoordinates) {
        return;
      }

      if (!routeHasBeenEdited) {
        setIsProcessingRouteUpdates(false);
        return;
      }

      if (activeRouteCoordinates.length > 0) {
        try {
          setIsLoadingRouteData(true);
          setRouteDataError(null);

          const { data: routeData } = await fetchRouteData(
            activeRouteCoordinates,
          );

          if (!hasBeenCancelled) {
            setRouteData(routeData);
          }
        } catch {
          if (!hasBeenCancelled) {
            setRouteDataError(new Error('Failed to update route data'));
          }
        } finally {
          if (!hasBeenCancelled) {
            setIsLoadingRouteData(false);
            setRouteHasBeenEdited(false);
            setIsProcessingRouteUpdates(false);
          }
        }
      } else {
        setRouteData(null);
        setRouteHasBeenEdited(false);
        setIsProcessingRouteUpdates(false);
      }
    };

    updateRouteData();

    return () => {
      hasBeenCancelled = true;
      setIsLoadingRouteData(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRouteCoordinates, isEditingRouteCoordinates, fetchRouteData]);

  return {
    activeRouteCoordinates: activeRouteCoordinatesValue,
    activeRouteDistance: routeData?.distance ?? 0,
    activeRouteBoundingBox: routeData?.boundingBox,
    activeRouteElevationStats: routeData?.elevationStats,
    activeRouteControlPoints,
    isEditingRouteCoordinates,
    isProcessingRouteUpdates,
    selectedRoutePoint,
    isLoadingRouteBetweenPoints,
    isLoadingRouteData,
    activeRouteError: coordinatesError ?? routeDataError,
    setActiveRouteControlPoints,
    setIsEditingRouteCoordinates,
    setSelectedRoutePoint,
    setRouteHasBeenEdited,
    handleGpxUpload,
  };
};

export type ActiveRouteState = ReturnType<typeof useActiveRoute>;
