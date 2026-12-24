import 'mapbox-gl/dist/mapbox-gl.css';
import { useMemo, useRef } from 'react';
import { AnimatePresence } from 'motion/react';

import { BoundingBox, PointOfInterest, Waypoint } from '~/types';
import { formatBounds } from '~/utils/map';
import { DEFAULT_MAP_BOUNDS } from '~/constants/map';

import { ActionButtonsContainer } from './components/ActionButtonsContainer';
import { PoiCoordinatesToolbar } from './components/PoiCoordinatesToolbar';
import { SelectedRoutePointToolbar } from './components/SelectedRoutePointToolbar';
import { RouteCoordinatesToolbar } from './components/RouteCoordinatesToolbar';
import { ViewMapToolbar } from './components/ViewMapToolbar';
import { RouteStats } from './components/RouteStats';
import { RoutingModeSelector } from './components/RoutingModeSelector';
import { useDrawRoute } from './hooks/useDrawRoute';
import { useLoadMap } from './hooks/useLoadMap';
import { useMapCursor } from './hooks/useMapCursor';
import { useMapState, type MapState } from './hooks/useMapState';
import { useActiveRoute, type ActiveRouteState } from './hooks/useActiveRoute';
import { usePointsOfInterest } from './hooks/usePointsOfInterest';
import { useResetBounds } from './hooks/useResetBounds';
import { useResizeMap } from './hooks/useResizeMap';
import { useWaypoints } from './hooks/useWaypoints';
import { useFitToInitialBounds } from './hooks/useFitToInitialBounds';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { useInertAttribute } from '~/hooks/useInertAttribute';

type EditorMapProps = MapState &
  ActiveRouteState & {
    showPublicDisplayPreview: boolean;
    rootPanelIsAnimating: boolean;
    routePanelIsOpen: boolean;
    routePanelIsAnimating: boolean;
    hasMadeRouteChanges: boolean;
    currentPointsOfInterest: PointOfInterest[];
    activePointOfInterest: string | null;
    pointOfInterestPanelIsOpen: boolean;
    pointOfInterestPanelIsAnimating: boolean;
    hasMadePointOfInterestChanges: boolean;
    currentWaypoints: Waypoint[];
    activeWaypoint: string | null;
    waypointPanelIsOpen: boolean;
    waypointPanelIsAnimating: boolean;
    hasMadeWaypointChanges: boolean;
    initialBoundingBox?: BoundingBox;
    onEditPointOfInterest: (pointOfInterestId: string) => void;
    onEditWaypoint: (waypointId: string) => void;
  };

export const EditorMap = ({
  initialBoundingBox,
  showPublicDisplayPreview,
  // Map state
  isMapLoaded,
  isAtInitialBounds,
  isEditingPoiCoordinates,
  isProcessingRouteUpdates,
  editPointOfInterestType,
  editWaypointType,
  editWaypointCoordinates,
  isViewingMapOnSmallScreen,
  routingMode,
  // Active route state
  activeRouteDistance,
  activeRouteCoordinates,
  activeRouteControlPoints,
  activeRouteBoundingBox,
  activeRouteElevationStats,
  isEditingRouteCoordinates,
  selectedRoutePoint,
  isLoadingRouteData,
  isLoadingRouteBetweenPoints,
  // Panel states
  rootPanelIsAnimating,
  routePanelIsOpen,
  routePanelIsAnimating,
  hasMadeRouteChanges,
  currentPointsOfInterest,
  activePointOfInterest,
  pointOfInterestPanelIsOpen,
  pointOfInterestPanelIsAnimating,
  hasMadePointOfInterestChanges,
  currentWaypoints,
  activeWaypoint,
  waypointPanelIsOpen,
  waypointPanelIsAnimating,
  hasMadeWaypointChanges,
  // Handlers
  fitToInitialBounds,
  onEditPointOfInterest,
  onUpdatePoiCoordinates,
  onEditWaypoint,
  setIsMapLoaded,
  setIsAtInitialBounds,
  setIsEditingPoiCoordinates,
  setEditPointOfInterestType,
  setEditWaypointType,
  setEditWaypointCoordinates,
  setActiveRouteControlPoints,
  setSelectedRoutePoint,
  setIsViewingMapOnSmallScreen,
  setRoutingMode,
  // Refs
  mapRef,
  fitToInitialBoundsRef,
  isResettingBoundsRef,
  editRouteActionsRef,
}: EditorMapProps) => {
  const mapAreaRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const initialBounds = useMemo(
    () =>
      initialBoundingBox
        ? formatBounds(initialBoundingBox)
        : DEFAULT_MAP_BOUNDS,
    [initialBoundingBox],
  );
  const { isSmallScreen } = useMediaQuery();
  useInertAttribute(mapAreaRef, showPublicDisplayPreview);

  const isAnyPanelAnimating =
    rootPanelIsAnimating ||
    routePanelIsAnimating ||
    pointOfInterestPanelIsAnimating ||
    waypointPanelIsAnimating;
  const hasMadeAnyChanges =
    hasMadeRouteChanges ||
    hasMadePointOfInterestChanges ||
    hasMadeWaypointChanges;
  const showRouteStats =
    activeRouteDistance > 0 &&
    !isEditingRouteCoordinates &&
    !isProcessingRouteUpdates &&
    !isLoadingRouteData &&
    !isSmallScreen;

  useLoadMap({
    initialBounds,
    setIsMapLoaded,
    mapRef,
    mapContainerRef,
  });

  useResizeMap({
    isAnyPanelAnimating,
    isMapLoaded,
    mapRef,
  });

  useResetBounds({
    isMapLoaded,
    initialBounds,
    isAnyPanelAnimating,
    routePanelIsOpen,
    pointOfInterestPanelIsOpen,
    waypointPanelIsOpen,
    mapRef,
    isResettingBoundsRef,
  });

  useFitToInitialBounds({
    isMapLoaded,
    initialBounds,
    activeRouteBoundingBox,
    activeRouteCoordinates,
    setIsAtInitialBounds,
    mapRef,
    fitToInitialBoundsRef,
    isResettingBoundsRef,
  });

  useMapCursor({
    isMapLoaded,
    isEditingRouteCoordinates,
    isEditingPoiCoordinates,
    mapRef,
  });

  useDrawRoute({
    routePanelIsOpen,
    routePanelIsAnimating,
    waypointPanelIsOpen,
    waypointPanelIsAnimating,
    isEditingRouteCoordinates,
    isProcessingRouteUpdates,
    isMapLoaded,
    activeRouteCoordinates,
    selectedRoutePoint,
    initialBounds,
    activeRouteBoundingBox,
    isLoadingRouteData,
    setActiveRouteControlPoints,
    setSelectedRoutePoint,
    mapRef,
    isResettingBoundsRef,
  });

  usePointsOfInterest({
    isMapLoaded,
    currentPointsOfInterest,
    activePointOfInterest,
    pointOfInterestPanelIsOpen,
    pointOfInterestPanelIsAnimating,
    hasMadeAnyChanges,
    isEditingPoiCoordinates,
    isEditingRouteCoordinates,
    isViewingMapOnSmallScreen,
    editPointOfInterestType,
    onEditPointOfInterest,
    onUpdatePoiCoordinates,
    setEditPointOfInterestType,
    mapRef,
  });

  useWaypoints({
    isMapLoaded,
    activeRouteDistance,
    activeRouteCoordinates,
    currentWaypoints,
    activeWaypoint,
    waypointPanelIsOpen,
    waypointPanelIsAnimating,
    hasMadeWaypointChanges,
    editWaypointType,
    editWaypointCoordinates,
    isEditingRouteCoordinates,
    isViewingMapOnSmallScreen,
    onEditWaypoint,
    setIsViewingMapOnSmallScreen,
    setEditWaypointType,
    setEditWaypointCoordinates,
    mapRef,
  });

  return (
    <div
      ref={mapAreaRef}
      className="bg-secondary-100 relative isolate flex h-full w-full"
    >
      <div ref={mapContainerRef} className="h-full w-full" />
      <AnimatePresence>
        {showRouteStats && (
          <RouteStats
            distance={activeRouteDistance}
            elevationGain={activeRouteElevationStats?.elevationGain ?? 0}
            isAnimatingPanel={isAnyPanelAnimating}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isEditingRouteCoordinates && (
          <RoutingModeSelector
            routingMode={routingMode}
            setRoutingMode={setRoutingMode}
          />
        )}
      </AnimatePresence>
      <ActionButtonsContainer
        isMapLoaded={isMapLoaded}
        isAtInitialBounds={isAtInitialBounds}
        resetRoute={fitToInitialBounds}
        mapRef={mapRef}
      />
      <RouteCoordinatesToolbar
        isEditingRouteCoordinates={isEditingRouteCoordinates}
        selectedRoutePoint={selectedRoutePoint}
        activeRouteControlPoints={activeRouteControlPoints}
        isLoadingRouteBetweenPoints={isLoadingRouteBetweenPoints}
        disableHotkeys={showPublicDisplayPreview}
        setActiveRouteControlPoints={setActiveRouteControlPoints}
        editRouteActionsRef={editRouteActionsRef}
      />
      <SelectedRoutePointToolbar
        selectedRoutePoint={selectedRoutePoint}
        disableHotkeys={showPublicDisplayPreview}
        setSelectedRoutePoint={setSelectedRoutePoint}
        setActiveRouteControlPoints={setActiveRouteControlPoints}
      />
      <PoiCoordinatesToolbar
        isVisible={isEditingPoiCoordinates}
        disableHotkeys={showPublicDisplayPreview}
        onClose={() => setIsEditingPoiCoordinates(false)}
      />
      <ViewMapToolbar
        isVisible={isViewingMapOnSmallScreen}
        disableHotkeys={showPublicDisplayPreview}
        onClose={() => setIsViewingMapOnSmallScreen(false)}
      />
    </div>
  );
};

export { useMapState, useActiveRoute };
