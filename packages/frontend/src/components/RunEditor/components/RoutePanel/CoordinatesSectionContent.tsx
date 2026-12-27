import { useRef, type ChangeEvent } from 'react';

import { Button } from '~/primitives';
import { RouteData } from '~/types';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { cn } from '~/utils';

import { processGpxFile } from './utils';

interface CoordinatesSectionContentProps {
  isEditingRouteCoordinates: boolean;
  isLoadingRouteBetweenPoints: boolean;
  hasAnyCoordinates: boolean;
  hasActiveWaypoint: boolean;
  onSaveRouteCoordinates: () => void;
  onCancelEditRouteCoordinates: () => void;
  onEditRouteCoordinates: () => void;
  onViewMap: () => void;
  onUploadGpx: (gpxRouteData: RouteData) => void;
  setGpxUploadError: (error: string | null) => void;
  onClearCoordinates: () => void;
}

export const CoordinatesSectionContent = ({
  isEditingRouteCoordinates,
  isLoadingRouteBetweenPoints,
  hasAnyCoordinates,
  hasActiveWaypoint,
  onSaveRouteCoordinates,
  onCancelEditRouteCoordinates,
  onEditRouteCoordinates,
  onViewMap,
  onUploadGpx,
  setGpxUploadError,
  onClearCoordinates,
}: CoordinatesSectionContentProps) => {
  const { isSmallScreen } = useMediaQuery();

  if (isEditingRouteCoordinates) {
    return (
      <div className="flex items-center gap-2">
        <Button
          color="success"
          size="small"
          disabled={isLoadingRouteBetweenPoints}
          onClick={onSaveRouteCoordinates}
        >
          Save
        </Button>
        <Button
          color="gray"
          size="small"
          onClick={onCancelEditRouteCoordinates}
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div
      className={cn('flex items-center gap-2', {
        'flex-col items-start gap-2.5': !(isSmallScreen || hasAnyCoordinates),
      })}
    >
      <Button
        color="secondary"
        size="small"
        disabled={hasActiveWaypoint}
        onClick={onEditRouteCoordinates}
      >
        {hasAnyCoordinates ? 'Edit' : 'Edit coordinates'}
      </Button>
      <CoordinatesSecondaryButton
        hasAnyCoordinates={hasAnyCoordinates}
        isSmallScreen={isSmallScreen}
        onViewMap={onViewMap}
        onUploadGpx={onUploadGpx}
        setGpxUploadError={setGpxUploadError}
        onClearCoordinates={onClearCoordinates}
      />
    </div>
  );
};

function CoordinatesSecondaryButton({
  hasAnyCoordinates,
  isSmallScreen,
  onViewMap,
  onClearCoordinates,
  onUploadGpx,
  setGpxUploadError,
}: {
  hasAnyCoordinates: boolean;
  isSmallScreen: boolean;
  onViewMap: () => void;
  onClearCoordinates: () => void;
  onUploadGpx: (gpxRouteData: RouteData) => void;
  setGpxUploadError: (error: string | null) => void;
}) {
  const gpxFileInputRef = useRef<HTMLInputElement>(null);

  if (isSmallScreen) {
    return (
      <Button color="gray" size="small" onClick={onViewMap}>
        View map
      </Button>
    );
  }

  if (hasAnyCoordinates) {
    return (
      <Button color="errorOutline" size="small" onClick={onClearCoordinates}>
        Clear
      </Button>
    );
  }

  const handleGpxFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file || !file.name.toLowerCase().endsWith('.gpx')) {
      return;
    }

    try {
      setGpxUploadError(null);
      const routeData = await processGpxFile(file);
      onUploadGpx(routeData);
    } catch (error) {
      setGpxUploadError(
        error instanceof Error ? error.message : 'Failed to upload GPX file',
      );
    }
  };

  return (
    <>
      <input
        ref={gpxFileInputRef}
        type="file"
        accept=".gpx"
        hidden
        tabIndex={-1}
        onChange={handleGpxFileChange}
      />
      <Button
        color="gray"
        size="small"
        onClick={() => gpxFileInputRef.current?.click()}
      >
        Upload GPX
      </Button>
    </>
  );
}
