import { useCallback } from 'react';

import { Waypoint } from '~/types';
import { Text } from '~/primitives';
import { cn } from '~/utils';
import { WaypointIcon } from '~/components/LocationIcon';

interface WaypointItemProps {
  waypoint: Waypoint;
  isClickable: boolean;
  tabIndex: number;
  setActiveWaypoint: (waypointId: string) => void;
}

export const WaypointItem = ({
  waypoint,
  isClickable,
  tabIndex,
  setActiveWaypoint,
}: WaypointItemProps) => {
  const handleClick = useCallback(() => {
    if (isClickable) {
      setActiveWaypoint(waypoint.id);
    }
  }, [isClickable, waypoint.id, setActiveWaypoint]);

  return (
    <div key={waypoint.id} className="flex items-center gap-1">
      <WaypointIcon type={waypoint.type} />
      <button
        tabIndex={tabIndex}
        onClick={handleClick}
        disabled={!isClickable}
        className={cn('min-w-0 flex-1 rounded-md px-1 py-0.5 text-left', {
          'cursor-pointer hover:bg-gray-200': isClickable,
        })}
      >
        <Text className="truncate">{waypoint.name}</Text>
      </button>
    </div>
  );
};
