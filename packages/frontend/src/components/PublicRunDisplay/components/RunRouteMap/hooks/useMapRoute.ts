import type { Map } from 'mapbox-gl';
import {
  RefObject,
  useEffect,
  useRef,
  type MutableRefObject,
  useMemo,
} from 'react';

import type { RouteCoordinates } from '~/types';
import { getLineFeature, getRouteLayer } from '~/utils/map';

import { getRouteAnimationDuration } from '../utils';

interface UseMapRouteProps {
  isMapLoaded: boolean;
  mapRef: RefObject<Map>;
  coordinates: RouteCoordinates[];
  routeDistance: number;
  routeIsAnimating: boolean;
  animateRouteRef: MutableRefObject<(() => void) | null>;
  setRouteIsAnimating: (routeIsAnimating: boolean) => void;
}

export const useMapRoute = ({
  isMapLoaded,
  coordinates,
  routeIsAnimating,
  routeDistance,
  mapRef,
  animateRouteRef,
  setRouteIsAnimating,
}: UseMapRouteProps) => {
  const isInitialLoadRef = useRef(true);
  const isVisibleRef = useRef(document.visibilityState === 'visible');
  const animationDuration = useMemo(
    () => getRouteAnimationDuration(routeDistance),
    [routeDistance],
  );

  // Draw route
  useEffect(() => {
    if (!isMapLoaded || !mapRef.current || !coordinates.length) {
      return;
    }

    const map = mapRef.current;
    let animationFrame: number | null = null;
    const routeLayer = getRouteLayer();

    const cancelAnimation = () => {
      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    };

    const drawRoute = () => {
      cancelAnimation();
      const source = map.getSource(routeLayer.source);
      const routeLineFeature = getLineFeature(coordinates);

      if (source) {
        (source as mapboxgl.GeoJSONSource).setData(routeLineFeature);
        if (map.getLayer(routeLayer.id)) {
          map.setPaintProperty(routeLayer.id, 'line-trim-offset', [0, 0]);
        }
      } else {
        map.addSource(routeLayer.source, {
          type: 'geojson',
          data: routeLineFeature,
          tolerance: 0,
        });
        map.addLayer(routeLayer);
      }
    };

    const clearRoute = () => {
      if (map.getLayer(routeLayer.id)) {
        map.removeLayer(routeLayer.id);
      }
      if (map.getSource(routeLayer.source)) {
        map.removeSource(routeLayer.source);
      }
    };

    const animateRoute = () => {
      setRouteIsAnimating(true);
      cancelAnimation();
      clearRoute();

      map.addSource(routeLayer.source, {
        type: 'geojson',
        data: getLineFeature(coordinates),
        lineMetrics: true,
        tolerance: 0,
      });
      map.addLayer({
        ...routeLayer,
        paint: {
          ...routeLayer.paint,
          'line-trim-offset': [0, 1],
        },
      });

      let startTime: number | null = null;

      const step = (timestamp: number) => {
        if (!startTime) {
          startTime = timestamp;
        }
        const progress = Math.min(
          (timestamp - startTime) / animationDuration,
          1,
        );

        if (map.getLayer(routeLayer.id)) {
          // The span between the two offsets is trimmed, so [progress, 1]
          // keeps the start of the route visible and hides the remainder.
          map.setPaintProperty(
            routeLayer.id,
            'line-trim-offset',
            progress < 1 ? [progress, 1] : [0, 0],
          );
        }

        if (progress < 1) {
          animationFrame = requestAnimationFrame(step);
        } else {
          animationFrame = null;
        }
      };

      animationFrame = requestAnimationFrame(step);
    };
    animateRouteRef.current = animateRoute;

    const onStyleLoad = () => {
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
        if (isVisibleRef.current) {
          // The iframe is visible when the style loads for the first time
          animateRoute();
        }
      } else {
        // When switching styles
        drawRoute();
      }
    };
    map.on('style.load', onStyleLoad);

    const handleMapVisibility = () => {
      if (
        !isVisibleRef.current &&
        document.visibilityState === 'visible' &&
        map.isStyleLoaded()
      ) {
        isVisibleRef.current = true;
        // The iframe is scrolled into view
        animateRoute();
      }
    };
    document.addEventListener('visibilitychange', handleMapVisibility);

    return () => {
      isInitialLoadRef.current = true;
      animateRouteRef.current = null;
      cancelAnimation();
      map.off('style.load', onStyleLoad);
      document.removeEventListener('visibilitychange', handleMapVisibility);
    };
  }, [
    isMapLoaded,
    coordinates,
    animationDuration,
    setRouteIsAnimating,
    mapRef,
    animateRouteRef,
  ]);

  // Reset animating state
  useEffect(() => {
    if (!routeIsAnimating) {
      return;
    }

    const animationTimeout = setTimeout(() => {
      setRouteIsAnimating(false);
    }, animationDuration);

    return () => {
      clearTimeout(animationTimeout);
      setRouteIsAnimating(false);
    };
  }, [routeIsAnimating, animationDuration, setRouteIsAnimating]);
};
