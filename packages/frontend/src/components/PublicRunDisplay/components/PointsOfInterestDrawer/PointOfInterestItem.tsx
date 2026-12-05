import { useCallback } from 'react';

import { Text } from '~/primitives';
import { PointOfInterest } from '~/types';
import { cn } from '~/utils';
import { PointOfInterestIcon } from '~/components/LocationIcon';

interface PointOfInterestItemProps {
  pointOfInterest: PointOfInterest;
  isClickable: boolean;
  tabIndex: number;
  setActivePointOfInterest: (poiId: string) => void;
}

export const PointOfInterestItem = ({
  pointOfInterest,
  isClickable,
  tabIndex,
  setActivePointOfInterest,
}: PointOfInterestItemProps) => {
  const handleClick = useCallback(() => {
    if (isClickable) {
      setActivePointOfInterest(pointOfInterest.id);
    }
  }, [isClickable, pointOfInterest.id, setActivePointOfInterest]);

  return (
    <button
      className={cn('flex items-center gap-2 rounded-md px-1 py-0.5', {
        'cursor-pointer hover:bg-gray-200': isClickable,
      })}
      onClick={handleClick}
      disabled={!isClickable}
      tabIndex={tabIndex}
    >
      <PointOfInterestIcon type={pointOfInterest.type} />
      <Text className="truncate">{pointOfInterest.name}</Text>
    </button>
  );
};
