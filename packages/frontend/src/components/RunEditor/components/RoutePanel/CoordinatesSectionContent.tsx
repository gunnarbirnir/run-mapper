import { Button } from '~/primitives';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { cn } from '~/utils';

interface CoordinatesSectionContentProps {
  isEditingRouteCoordinates: boolean;
  isLoadingRouteBetweenPoints: boolean;
  hasAnyCoordinates: boolean;
  hasActiveWaypoint: boolean;
  onSaveRouteCoordinates: () => void;
  onCancelEditRouteCoordinates: () => void;
  onEditRouteCoordinates: () => void;
  onViewMap: () => void;
  onUploadGpx: () => void;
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
  onUploadGpx,
  onViewMap,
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
        onClearCoordinates={onClearCoordinates}
      />
    </div>
  );
};

function CoordinatesSecondaryButton({
  hasAnyCoordinates,
  isSmallScreen,
  onViewMap,
  onUploadGpx,
  onClearCoordinates,
}: {
  hasAnyCoordinates: boolean;
  isSmallScreen: boolean;
  onViewMap: () => void;
  onUploadGpx: () => void;
  onClearCoordinates: () => void;
}) {
  if (isSmallScreen) {
    return (
      <Button color="gray" size="small" onClick={onViewMap}>
        View map
      </Button>
    );
  }

  return hasAnyCoordinates ? (
    <Button color="errorOutline" size="small" onClick={onClearCoordinates}>
      Clear
    </Button>
  ) : (
    <Button color="gray" size="small" onClick={onUploadGpx}>
      Upload GPX
    </Button>
  );
}
