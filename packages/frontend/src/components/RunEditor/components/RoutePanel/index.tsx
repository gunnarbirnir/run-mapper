import { useField, useForm, useStore } from '@tanstack/react-form';
import { motion } from 'motion/react';
import {
  useCallback,
  useMemo,
  useEffect,
  useState,
  useLayoutEffect,
  useRef,
} from 'react';
import z from 'zod';

import { useId } from '~/hooks/useId';
import {
  Button,
  Dialog,
  Form,
  SidePanel,
  StatusMessage,
  Text,
} from '~/primitives';
import {
  BoundingBox,
  RouteCoordinates,
  PublicRoute,
  Waypoint,
  ElevationStats,
  RouteData,
} from '~/types';
import { formatNumber, getFieldError } from '~/utils';
import { getBoundingBox, isSameRoute } from '~/utils/route';

import { usePanelForm } from '../../hooks/usePanelForm';
import type { PanelState } from '../../hooks/usePanelState';
import { isUnchangedDefaultWaypoints, sortWaypoints } from '../../utils';
import { MapState } from '../EditorMap/hooks/useMapState';
import { ItemsSection } from '../ItemsSection';
import { WaypointItem } from './WaypointItem';
import { CoordinatesSectionContent } from './CoordinatesSectionContent';

interface RoutePanelProps extends PanelState<PublicRoute> {
  activeRouteDistance: number;
  activeRouteCoordinates: RouteCoordinates[];
  activeRouteBoundingBox?: BoundingBox;
  activeRouteElevationStats?: ElevationStats;
  activeRouteError: Error | null;
  isLoadingRouteData: boolean;
  isLoadingRouteBetweenPoints: boolean;
  isEditingRouteCoordinates: boolean;
  currentWaypoints: Waypoint[];
  activeWaypoint: string | null;
  hasUpdatedRouteWaypoints: boolean;
  showPublicDisplayPreview: boolean;
  onAddWaypoint: () => void;
  onEditWaypoint: (waypointId: string) => void;
  onViewMap: () => void;
  setActiveRouteControlPoints: (coordinates: RouteCoordinates[]) => void;
  setIsEditingRouteCoordinates: (isEditing: boolean) => void;
  setHasUpdatedRouteWaypoints: (hasUpdated: boolean) => void;
  setRouteHasBeenEdited: (hasBeenEdited: boolean) => void;
  handleGpxUpload: (gpxRouteData: RouteData) => void;
  editRouteActionsRef: MapState['editRouteActionsRef'];
}

const routeFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  displayDistance: z
    .string()
    .regex(/^[0-9]+(\.[0-9]{1,2})?$/, 'Incorrect format')
    .or(z.literal('')),
  coordinates: z
    .array(
      z.object({
        id: z.string(),
        isControlPoint: z.boolean(),
        lat: z.number(),
        lng: z.number(),
        elevation: z.number().or(z.undefined()),
        distance: z.number().or(z.undefined()),
      }),
    )
    .min(2, 'At least 2 coordinates are required'),
});

const mapCoordinatesToFormValue = (coordinates: RouteCoordinates[]) => {
  return coordinates.map((coordinate) => ({
    ...coordinate,
    // Required for types to match
    elevation: coordinate.elevation,
    distance: coordinate.distance,
  }));
};

export const RoutePanel = ({
  editId,
  currentItems,
  activeRouteDistance,
  activeRouteCoordinates,
  activeRouteBoundingBox,
  activeRouteElevationStats,
  activeRouteError,
  isEditingRouteCoordinates,
  isLoadingRouteData,
  isLoadingRouteBetweenPoints,
  showPanel,
  isAnimatingPanel,
  currentWaypoints,
  activeWaypoint,
  hasUpdatedRouteWaypoints,
  showPublicDisplayPreview,
  onClose,
  onUpdateItem,
  onAddItem,
  onHasMadeChanges,
  onDeleteItem,
  onAddWaypoint,
  onEditWaypoint,
  onViewMap,
  setActiveRouteControlPoints,
  setIsEditingRouteCoordinates,
  setHasUpdatedRouteWaypoints,
  setRouteHasBeenEdited,
  handleGpxUpload,
  editRouteActionsRef,
}: RoutePanelProps) => {
  const nameId = useId('route-name');
  const distanceId = useId('route-distance');
  const [coordinatesDialogOpen, setCoordinatesDialogOpen] = useState(false);
  // To prevent flickering when animating the panel
  const [routeDistanceCached, setRouteDistanceCached] =
    useState(activeRouteDistance);
  const [cachedRouteId, setCachedRouteId] = useState(editId);
  const [elevationGainCached, setElevationGainCached] = useState(
    activeRouteElevationStats?.elevationGain ?? 0,
  );
  const [clearCoordinatesDialogOpen, setClearCoordinatesDialogOpen] =
    useState(false);
  const [gpxUploadError, setGpxUploadError] = useState<string | null>(null);
  const previousWaypointsRef = useRef(currentWaypoints);

  // Layout effect to prevent flicker of invalid waypoints
  useLayoutEffect(() => {
    if (!isAnimatingPanel || showPanel) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRouteDistanceCached(activeRouteDistance);
      setElevationGainCached(activeRouteElevationStats?.elevationGain ?? 0);
      setCachedRouteId(editId);
    }
  }, [
    activeRouteDistance,
    activeRouteElevationStats?.elevationGain,
    editId,
    isAnimatingPanel,
    showPanel,
  ]);

  const formDefaultValues = useMemo(() => {
    const editRoute = currentItems.find((route) => route.id === editId);
    return {
      name: editRoute?.name || '',
      displayDistance: editRoute?.displayDistance?.toString() || '',
      coordinates:
        editRoute?.coordinates.map((coordinate) => ({
          id: coordinate.id,
          isControlPoint: coordinate.isControlPoint,
          elevation: coordinate.elevation,
          distance: coordinate.distance,
          lat: coordinate.lat,
          lng: coordinate.lng,
        })) || [],
    };
  }, [editId, currentItems]);

  const hasDefaultWaypoints = useMemo(() => {
    return isUnchangedDefaultWaypoints(currentWaypoints);
  }, [currentWaypoints]);
  const sortedWaypoints = useMemo(
    () => [...currentWaypoints].sort(sortWaypoints),
    [currentWaypoints],
  );
  const waypointLayoutDependency = sortedWaypoints
    .map((waypoint) => waypoint.id)
    .join();
  const hasInvalidWaypoints = sortedWaypoints.some(
    (waypoint) =>
      !['start', 'end'].includes(waypoint.type) &&
      waypoint.position > routeDistanceCached,
  );

  const routeForm = useForm({
    defaultValues: formDefaultValues,
    validators: {
      onBlur: routeFormSchema,
      onSubmit: routeFormSchema,
    },
    onSubmit: ({ value }) => {
      const updatedRoute = {
        name: value.name,
        distance: activeRouteDistance,
        displayDistance: value.displayDistance
          ? Number(value.displayDistance)
          : undefined,
        boundingBox:
          activeRouteBoundingBox ?? getBoundingBox(value.coordinates),
        coordinates: activeRouteCoordinates,
        elevationStats: activeRouteElevationStats ?? {
          elevationGain: 0,
          elevationLoss: 0,
          netElevation: 0,
          maxElevation: 0,
          minElevation: 0,
        },
      };

      if (editId) {
        onUpdateItem(editId, updatedRoute);
      } else {
        onAddItem({
          ...updatedRoute,
          waypoints: currentWaypoints,
        });
      }
    },
  });

  const isDefaultValue =
    useStore(routeForm.store, (state) => state.isDefaultValue) &&
    !hasUpdatedRouteWaypoints;
  const hasValidRouteData = Boolean(activeRouteBoundingBox);
  const disableSubmit =
    isDefaultValue ||
    isEditingRouteCoordinates ||
    isLoadingRouteData ||
    hasInvalidWaypoints ||
    !hasValidRouteData;

  const {
    state: { value: coordinatesValue },
    handleChange: onCoordinatesChange,
    handleBlur: onCoordinatesBlur,
  } = useField({
    form: routeForm,
    name: 'coordinates',
  });

  const submitForm = useCallback(() => {
    if (!disableSubmit) {
      routeForm.handleSubmit();
    }
  }, [routeForm, disableSubmit]);

  const resetForm = useCallback(() => {
    routeForm.reset(formDefaultValues);
    previousWaypointsRef.current = currentWaypoints;
    setHasUpdatedRouteWaypoints(false);
  }, [
    currentWaypoints,
    setHasUpdatedRouteWaypoints,
    routeForm,
    formDefaultValues,
  ]);

  const closePanel = useCallback(() => {
    onClose();
    setIsEditingRouteCoordinates(false);
  }, [onClose, setIsEditingRouteCoordinates]);

  const saveRouteCoordinates = useCallback(() => {
    onCoordinatesChange(mapCoordinatesToFormValue(activeRouteCoordinates));
    setRouteHasBeenEdited(true);
    onCoordinatesBlur();
    setIsEditingRouteCoordinates(false);
  }, [
    activeRouteCoordinates,
    onCoordinatesChange,
    onCoordinatesBlur,
    setIsEditingRouteCoordinates,
    setRouteHasBeenEdited,
  ]);

  const cancelEditRouteCoordinates = useCallback(() => {
    setActiveRouteControlPoints(
      coordinatesValue.filter((coordinate) => coordinate.isControlPoint),
    );
    setIsEditingRouteCoordinates(false);
  }, [
    coordinatesValue,
    setActiveRouteControlPoints,
    setIsEditingRouteCoordinates,
  ]);

  const handleCancelEditRouteCoordinates = useCallback(() => {
    if (isSameRoute(coordinatesValue, activeRouteCoordinates)) {
      cancelEditRouteCoordinates();
    } else {
      setCoordinatesDialogOpen(true);
    }
  }, [coordinatesValue, activeRouteCoordinates, cancelEditRouteCoordinates]);

  const clearCoordinates = useCallback(() => {
    setActiveRouteControlPoints([]);
    onCoordinatesChange([]);
    setRouteHasBeenEdited(true);
    onCoordinatesBlur();
    setClearCoordinatesDialogOpen(false);
  }, [
    setActiveRouteControlPoints,
    onCoordinatesChange,
    onCoordinatesBlur,
    setRouteHasBeenEdited,
    setClearCoordinatesDialogOpen,
  ]);

  const onGpxUpload = useCallback(
    (gpxRouteData: RouteData) => {
      handleGpxUpload(gpxRouteData);
      onCoordinatesChange(mapCoordinatesToFormValue(gpxRouteData.coordinates));
      onCoordinatesBlur();
    },
    [handleGpxUpload, onCoordinatesChange, onCoordinatesBlur],
  );

  useEffect(() => {
    editRouteActionsRef.current.onSave = saveRouteCoordinates;
    editRouteActionsRef.current.onCancel = handleCancelEditRouteCoordinates;
  }, [
    saveRouteCoordinates,
    handleCancelEditRouteCoordinates,
    editRouteActionsRef,
  ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGpxUploadError(null);
  }, [isEditingRouteCoordinates, showPanel]);

  const {
    isEditing,
    saveDialogOpen,
    deleteDialogOpen,
    handleOnClose,
    handleOnDelete,
    handleSaveChanges,
    handleDiscardChanges,
    handleDeleteItem,
    handleCloseSaveDialog,
    handleCloseDeleteDialog,
  } = usePanelForm({
    editId,
    showPanel,
    isDefaultValue,
    disableHotkeys: isEditingRouteCoordinates,
    onClose: closePanel,
    resetForm,
    submitForm,
    onHasMadeChanges,
    onDeleteItem,
  });

  return (
    <SidePanel.Content
      key={editId ?? 'new-route'}
      title={isEditing ? 'Edit route' : 'Add route'}
      disableHotkeys={isEditingRouteCoordinates || showPublicDisplayPreview}
      onClose={handleOnClose}
    >
      <Form className="space-y-8" onSubmit={submitForm}>
        <section className="space-y-5">
          <routeForm.Field name="name">
            {(field) => (
              <Form.TextInput
                id={nameId}
                name="name"
                label="Name"
                placeholder="Route name"
                value={field.state.value}
                error={getFieldError(field)}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </routeForm.Field>
          <routeForm.Field name="displayDistance">
            {(field) => (
              <Form.TextInput
                id={distanceId}
                name="displayDistance"
                label="Display distance"
                infoText="In case the distance of the actual route is slightly off"
                placeholder="12.34"
                unit="km"
                value={field.state.value}
                pattern="[0-9]+(\.[0-9]{0,2})?"
                error={getFieldError(field)}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </routeForm.Field>
        </section>
        <routeForm.Field name="coordinates">
          {(field) => {
            const coordinatesError = getFieldError(field);
            return (
              <ItemsSection
                title="Coordinates"
                emptyText={
                  routeDistanceCached
                    ? `Route distance: ${formatNumber(routeDistanceCached, 2)} km\nElevation gain: ${formatNumber(elevationGainCached, 2)} m`
                    : 'The route itself can be created in the map. Click the button below to start editing the route.'
                }
                showEmptyText
                emptyTextClassName="whitespace-pre-line"
              >
                <CoordinatesSectionContent
                  isEditingRouteCoordinates={isEditingRouteCoordinates}
                  isLoadingRouteBetweenPoints={isLoadingRouteBetweenPoints}
                  hasActiveWaypoint={activeWaypoint !== null}
                  hasAnyCoordinates={routeDistanceCached > 0}
                  onSaveRouteCoordinates={saveRouteCoordinates}
                  onCancelEditRouteCoordinates={
                    handleCancelEditRouteCoordinates
                  }
                  onEditRouteCoordinates={() =>
                    setIsEditingRouteCoordinates(true)
                  }
                  onViewMap={onViewMap}
                  onUploadGpx={onGpxUpload}
                  setGpxUploadError={setGpxUploadError}
                  onClearCoordinates={() => setClearCoordinatesDialogOpen(true)}
                />
                {coordinatesError ? (
                  <Text className="text-error-600 mt-3 text-xs">
                    {coordinatesError}
                  </Text>
                ) : null}
                {activeRouteError ? (
                  <StatusMessage status="error" className="mt-3">
                    {activeRouteError.message}
                  </StatusMessage>
                ) : null}
                {gpxUploadError ? (
                  <StatusMessage status="error" className="mt-3">
                    {gpxUploadError}
                  </StatusMessage>
                ) : null}
              </ItemsSection>
            );
          }}
        </routeForm.Field>
        <ItemsSection
          title="Waypoints"
          emptyText="Waypoints are notable locations along the route. Start and End are default."
          showEmptyText={hasDefaultWaypoints}
          buttonLabel="Add waypoint"
          onAddClick={!isEditingRouteCoordinates ? onAddWaypoint : undefined}
        >
          {sortedWaypoints.length > 0 ? (
            <motion.div
              layout
              layoutDependency={waypointLayoutDependency}
              className="space-y-3"
            >
              {sortedWaypoints.map((waypoint) => (
                <WaypointItem
                  key={waypoint.id}
                  waypoint={waypoint}
                  layoutDependency={waypointLayoutDependency}
                  disabled={isEditingRouteCoordinates}
                  error={
                    !['start', 'end'].includes(waypoint.type) &&
                    waypoint.position > routeDistanceCached &&
                    // To prevent flicker when changing routes
                    cachedRouteId === editId
                  }
                  onEditWaypoint={onEditWaypoint}
                />
              ))}
            </motion.div>
          ) : null}
        </ItemsSection>
        <section className="flex flex-col gap-3">
          <routeForm.Subscribe
            selector={(state) => [state.isSubmitting]}
            children={([isSubmitting]) => (
              <Button
                type="submit"
                className="w-full"
                disabled={disableSubmit}
                isLoading={isSubmitting}
              >
                {isEditing ? 'Update Route' : 'Add Route'}
              </Button>
            )}
          />
          <Button
            color="gray"
            className="w-full"
            onClick={handleOnClose}
            disabled={isEditingRouteCoordinates}
          >
            Cancel
          </Button>
          {isEditing && (
            <Button
              color="errorOutline"
              className="w-full"
              onClick={handleOnDelete}
              disabled={isEditingRouteCoordinates}
            >
              Delete
            </Button>
          )}
        </section>
        <Dialog
          title="Save changes"
          description="Are you sure you want to close without saving your changes?"
          isOpen={saveDialogOpen}
          buttons={[
            {
              label: 'Save',
              onClick: handleSaveChanges,
            },
            {
              label: 'Discard',
              color: 'errorOutline',
              onClick: () => {
                if (editId) {
                  onUpdateItem(
                    editId,
                    {
                      waypoints: previousWaypointsRef.current,
                    },
                    false,
                  );
                }
                handleDiscardChanges();
              },
            },
          ]}
          onClose={handleCloseSaveDialog}
        />
        <Dialog
          title="Delete Route"
          description="Are you sure you want to delete this route?"
          isOpen={deleteDialogOpen}
          buttons={[
            {
              label: 'Delete',
              color: 'errorOutline',
              onClick: handleDeleteItem,
            },
            {
              label: 'Cancel',
              onClick: handleCloseDeleteDialog,
            },
          ]}
          onClose={handleCloseDeleteDialog}
        />
        <Dialog
          title="Save changes"
          description="Are you sure you want to stop editing without saving your changes?"
          isOpen={coordinatesDialogOpen}
          buttons={[
            {
              label: 'Save',
              onClick: () => {
                saveRouteCoordinates();
                setCoordinatesDialogOpen(false);
              },
            },
            {
              label: 'Discard',
              color: 'errorOutline',
              onClick: () => {
                cancelEditRouteCoordinates();
                setCoordinatesDialogOpen(false);
              },
            },
          ]}
          onClose={() => setCoordinatesDialogOpen(false)}
        />
        <Dialog
          title="Clear coordinates"
          description="Are you sure you want to clear the coordinates?"
          isOpen={clearCoordinatesDialogOpen}
          buttons={[
            {
              label: 'Clear',
              color: 'errorOutline',
              onClick: clearCoordinates,
            },
            {
              label: 'Cancel',
              onClick: () => {
                setClearCoordinatesDialogOpen(false);
              },
            },
          ]}
          onClose={() => setClearCoordinatesDialogOpen(false)}
        />
      </Form>
    </SidePanel.Content>
  );
};
