import { useMemo, useState } from 'react';

import { IdProvider } from '~/context/IdContext';
import type {
  EditorRun,
  PointOfInterest,
  PublicRoute,
  Waypoint,
  RunUpdate,
  SuccessMessage,
} from '~/types';

import { EditorFooter } from './components/EditorFooter';
import { EditorMap, useMapState, useActiveRoute } from './components/EditorMap';
import { PublicDisplayPreview } from './components/PublicDisplayPreview';
import { SidePanelContainer } from './components/SidePanelContainer';
import { usePanelState } from './hooks/usePanelState';
import { useRootPanelState } from './hooks/useRootPanelState';
import { useWaypointCurrentItems } from './hooks/useWaypointCurrentItems';
import { getInitialBoundingBox } from './utils';

interface RunEditorProps {
  existingRun?: EditorRun;
  error?: Error | null;
  successMessage?: SuccessMessage | null;
  isDeleting?: boolean;
  isUpdatingPublicStatus?: boolean;
  onSubmit: (run: RunUpdate) => Promise<unknown>;
  onDeleteRun?: () => Promise<unknown>;
  onPublishRun?: () => Promise<unknown>;
  onUnpublishRun?: () => Promise<unknown>;
}

export const RunEditor = ({
  existingRun,
  error,
  successMessage,
  isDeleting = false,
  isUpdatingPublicStatus = false,
  onSubmit,
  onDeleteRun,
  onPublishRun,
  onUnpublishRun,
}: RunEditorProps) => {
  const routePanelState = usePanelState<PublicRoute>({
    existingItems: existingRun?.routes,
    lastUpdated: existingRun?.updatedAt,
  });
  const pointOfInterestPanelState = usePanelState<PointOfInterest>({
    existingItems: existingRun?.pointsOfInterest,
    lastUpdated: existingRun?.updatedAt,
  });
  const waypointPanelState = usePanelState<Waypoint>({
    ...useWaypointCurrentItems({
      routePanelState,
    }),
  });
  const rootPanelState = useRootPanelState({
    routePanelState,
    pointOfInterestPanelState,
    waypointPanelState,
  });
  const [showPublicDisplayPreview, setShowPublicDisplayPreview] =
    useState(false);
  const [hasMadeChanges, setHasMadeChanges] = useState(false);

  const currentEditRoute = useMemo(
    () =>
      routePanelState.currentItems.find(
        (route) => route.id === routePanelState.editId,
      ),
    [routePanelState.currentItems, routePanelState.editId],
  );
  const initialBoundingBox = useMemo(
    () =>
      getInitialBoundingBox({
        routes: routePanelState.currentItems,
        pointsOfInterest: pointOfInterestPanelState.currentItems,
        defaultRouteId: existingRun?.defaultRouteId,
      }),
    [
      routePanelState.currentItems,
      pointOfInterestPanelState.currentItems,
      existingRun?.defaultRouteId,
    ],
  );

  const mapState = useMapState();
  const {
    isEditingPoiCoordinates,
    isViewingMapOnSmallScreen,
    routingMode,
    setIsEditingPoiCoordinates,
    setEditPointOfInterestType,
    setEditWaypointType,
    setEditWaypointCoordinates,
    setIsViewingMapOnSmallScreen,
    editRouteActionsRef,
    onUpdatePoiCoordinatesRef,
  } = mapState;
  const activeRouteState = useActiveRoute({
    panelIsOpen: routePanelState.showPanel,
    currentEditRoute,
    routingMode,
  });
  const {
    activeRouteCoordinates,
    activeRouteDistance,
    activeRouteBoundingBox,
    activeRouteElevationStats,
    activeRouteError,
    isEditingRouteCoordinates,
    isLoadingRouteData,
    isLoadingRouteBetweenPoints,
    setActiveRouteControlPoints,
    setIsEditingRouteCoordinates,
    setRouteHasBeenEdited,
    handleGpxUpload,
  } = activeRouteState;

  return (
    <IdProvider baseId="run-editor">
      <div className="relative isolate flex flex-1">
        <SidePanelContainer
          showPublicDisplayPreview={showPublicDisplayPreview}
          // Base props
          existingRun={existingRun}
          error={error}
          isDeleting={isDeleting}
          successMessage={successMessage}
          // Active route state
          activeRouteDistance={activeRouteDistance}
          activeRouteBoundingBox={activeRouteBoundingBox}
          activeRouteElevationStats={activeRouteElevationStats}
          activeRouteCoordinates={activeRouteCoordinates}
          isEditingRouteCoordinates={isEditingRouteCoordinates}
          activeRouteError={activeRouteError}
          isLoadingRouteData={isLoadingRouteData}
          isLoadingRouteBetweenPoints={isLoadingRouteBetweenPoints}
          // Panel states
          rootPanelState={rootPanelState}
          routePanelState={routePanelState}
          pointOfInterestPanelState={pointOfInterestPanelState}
          waypointPanelState={waypointPanelState}
          // Map state
          isEditingPoiCoordinates={isEditingPoiCoordinates}
          isViewingMapOnSmallScreen={isViewingMapOnSmallScreen}
          // Handlers
          onSubmit={onSubmit}
          onDeleteRun={onDeleteRun}
          setHasMadeChanges={setHasMadeChanges}
          setActiveRouteControlPoints={setActiveRouteControlPoints}
          setIsEditingRouteCoordinates={setIsEditingRouteCoordinates}
          setIsEditingPoiCoordinates={setIsEditingPoiCoordinates}
          setEditPointOfInterestType={setEditPointOfInterestType}
          setEditWaypointType={setEditWaypointType}
          setEditWaypointCoordinates={setEditWaypointCoordinates}
          setIsViewingMapOnSmallScreen={setIsViewingMapOnSmallScreen}
          setRouteHasBeenEdited={setRouteHasBeenEdited}
          handleGpxUpload={handleGpxUpload}
          // Refs
          editRouteActionsRef={editRouteActionsRef}
          onUpdatePoiCoordinatesRef={onUpdatePoiCoordinatesRef}
        />
        <div className="z-1 flex flex-1 flex-col">
          <div className="relative flex-1">
            <EditorMap
              {...mapState}
              {...activeRouteState}
              initialBoundingBox={initialBoundingBox}
              rootPanelIsAnimating={rootPanelState.isAnimatingRootPanel}
              showPublicDisplayPreview={showPublicDisplayPreview}
              // Route panel state
              routePanelIsOpen={routePanelState.showPanel}
              routePanelIsAnimating={routePanelState.isAnimatingPanel}
              hasMadeRouteChanges={routePanelState.hasMadeChanges}
              // Points of interest panel state
              currentPointsOfInterest={pointOfInterestPanelState.currentItems}
              activePointOfInterest={pointOfInterestPanelState.editId}
              pointOfInterestPanelIsOpen={pointOfInterestPanelState.showPanel}
              pointOfInterestPanelIsAnimating={
                pointOfInterestPanelState.isAnimatingPanel
              }
              hasMadePointOfInterestChanges={
                pointOfInterestPanelState.hasMadeChanges
              }
              // Waypoint panel state
              currentWaypoints={waypointPanelState.currentItems}
              activeWaypoint={waypointPanelState.editId}
              waypointPanelIsOpen={waypointPanelState.showPanel}
              waypointPanelIsAnimating={waypointPanelState.isAnimatingPanel}
              hasMadeWaypointChanges={waypointPanelState.hasMadeChanges}
              // Handlers
              onEditPointOfInterest={rootPanelState.onEditPointOfInterest}
              onEditWaypoint={rootPanelState.onEditWaypoint}
            />
            {showPublicDisplayPreview && existingRun && (
              <PublicDisplayPreview
                runId={existingRun.id}
                runName={existingRun.name}
                isPublic={existingRun.isPublic}
                lastUpdate={existingRun.updatedAt}
                hasMadeChanges={hasMadeChanges}
                onClose={() => setShowPublicDisplayPreview(false)}
              />
            )}
          </div>
          <EditorFooter
            existingRun={existingRun}
            currentRoutes={routePanelState.currentItems}
            hasMadeChanges={hasMadeChanges}
            isUpdatingPublicStatus={isUpdatingPublicStatus}
            showPublicDisplayPreview={showPublicDisplayPreview}
            isRootPanelOpen={rootPanelState.showRootPanel}
            setShowPublicDisplayPreview={setShowPublicDisplayPreview}
            onPublishRun={onPublishRun}
            onUnpublishRun={onUnpublishRun}
          />
        </div>
      </div>
    </IdProvider>
  );
};
