import { motion } from 'framer-motion';
import { useCallback } from 'react';

import { DEFAULT_EASING, DEFAULT_FADE_IN_DURATION } from '~/constants';
import { Text } from '~/primitives';
import { PointOfInterest } from '~/types';
import { cn } from '~/utils';

interface PointOfInterestNestedItemProps {
  pointOfInterest: PointOfInterest;
  isClickable: boolean;
  index: number;
  tabIndex: number;
  setActivePointOfInterest: (poiId: string) => void;
}

const ANIMATION_STAGGER = 0.05;

export const PointOfInterestNestedItem = ({
  pointOfInterest,
  isClickable,
  index,
  tabIndex,
  setActivePointOfInterest,
}: PointOfInterestNestedItemProps) => {
  const handleClick = useCallback(() => {
    if (isClickable) {
      setActivePointOfInterest(pointOfInterest.id);
    }
  }, [isClickable, pointOfInterest.id, setActivePointOfInterest]);

  return (
    <div className="flex items-center gap-2">
      <div className="size-2.5 shrink-0 rounded-full bg-gray-600" />
      <motion.button
        tabIndex={tabIndex}
        initial={{ opacity: 0, translateX: 10 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{
          duration: DEFAULT_FADE_IN_DURATION + index * ANIMATION_STAGGER,
          ease: DEFAULT_EASING,
        }}
        className={cn('min-w-0 flex-1 rounded-md px-2 py-0.5 text-left', {
          'cursor-pointer hover:bg-gray-200': isClickable,
        })}
        onClick={handleClick}
        disabled={!isClickable}
      >
        <Text className="truncate text-sm">{pointOfInterest.name}</Text>
      </motion.button>
    </div>
  );
};
