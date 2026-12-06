import type { ReactNode } from 'react';

import { Icon, Text } from '~/primitives';

interface VisibleToggleProps {
  children: ReactNode;
  isVisible: boolean;
  onToggle: () => void;
}

export const VisibleToggle = ({
  children,
  isVisible,
  onToggle,
}: VisibleToggleProps) => {
  return (
    <button
      className="mb-1 flex w-full cursor-pointer items-center gap-2 rounded-md px-1 hover:bg-gray-200"
      onClick={onToggle}
    >
      <Icon
        name={isVisible ? 'visible' : 'hidden'}
        className="size-5 text-gray-700"
      />
      <Text className="select-none">{children}</Text>
    </button>
  );
};
