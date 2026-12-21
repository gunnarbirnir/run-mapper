import { motion } from 'motion/react';

import { DEFAULT_EASING, DEFAULT_FADE_IN_DURATION } from '~/constants';
import { Icon, Text } from '~/primitives';
import { SLIDE_IN_DURATION } from '~/primitives/SidePanel';
import { formatNumber } from '~/utils';

interface RouteStatsProps {
  distance: number;
  elevationGain: number;
  isAnimatingPanel?: boolean;
}

const FADE_IN_DISTANCE = 10;

export const RouteStats = ({
  distance,
  elevationGain,
  isAnimatingPanel = false,
}: RouteStatsProps) => {
  const formattedDistance = `${formatNumber(distance, 1)} km`;
  const formattedElevation = `${Math.round(elevationGain)} m`;

  return (
    <motion.div
      initial={{ opacity: 0, translateX: -FADE_IN_DISTANCE }}
      exit={{
        opacity: 0,
        translateX: -FADE_IN_DISTANCE,
        transition: {
          duration: DEFAULT_FADE_IN_DURATION,
          delay: 0,
          ease: DEFAULT_EASING,
        },
      }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{
        duration: DEFAULT_FADE_IN_DURATION,
        delay: isAnimatingPanel ? SLIDE_IN_DURATION : 0,
        ease: DEFAULT_EASING,
      }}
      className="absolute top-3 left-3 z-10 flex items-center gap-2.5 rounded-xl bg-white px-2.5 py-1.5 shadow-md"
    >
      <div className="flex items-center gap-1.5">
        <Icon name="ruler" className="text-primary-500 size-6.5" />
        <Text className="ubuntu-font text-[0.9375rem] font-bold whitespace-nowrap">
          {formattedDistance}
        </Text>
      </div>
      <div className="h-6 w-px bg-gray-300" />
      <div className="flex items-center gap-1">
        <Icon
          name="mountain"
          className="text-primary-500 size-7 -translate-y-1"
        />
        <Text className="ubuntu-font text-[0.9375rem] font-bold whitespace-nowrap">
          {formattedElevation}
        </Text>
      </div>
    </motion.div>
  );
};
