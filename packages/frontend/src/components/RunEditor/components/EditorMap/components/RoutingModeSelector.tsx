import { motion } from 'motion/react';

import { DEFAULT_EASING, DEFAULT_FADE_IN_DURATION } from '~/constants';
import type { RoutingMode } from '~/types';
import { Form } from '~/primitives';

interface RoutingModeSelectorProps {
  routingMode: RoutingMode | null;
  setRoutingMode: (mode: RoutingMode | null) => void;
}

const FADE_IN_DISTANCE = 10;

export const RoutingModeSelector = ({
  routingMode,
  setRoutingMode,
}: RoutingModeSelectorProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, translateX: FADE_IN_DISTANCE }}
      exit={{ opacity: 0, translateX: FADE_IN_DISTANCE }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{
        duration: DEFAULT_FADE_IN_DURATION,
        ease: DEFAULT_EASING,
      }}
      className="absolute top-3 right-3 z-10 flex items-center rounded-lg bg-white px-2.5 py-2 shadow-md"
    >
      <Form.Dropdown
        id="routingMode"
        label="Routing mode"
        infoText="Which mode of travel is used when finding route between points"
        tooltipSide="bottom"
        value={routingMode ?? 'none'}
        onChange={(value) =>
          setRoutingMode(value === 'none' ? null : (value as RoutingMode))
        }
        items={[
          { label: 'None', value: 'none' },
          { label: 'Walking', value: 'walking' },
          { label: 'Driving', value: 'driving' },
        ]}
        className="h-8 p-2 text-sm"
      />
    </motion.div>
  );
};
