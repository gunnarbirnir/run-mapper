import { forwardRef } from 'react';

import { type IconName, Icon, Text, Tooltip } from '~/primitives';
import { cn } from '~/utils';

interface WidgetContentProps {
  height: number;
  text: string;
  tooltipLabel: string;
  isClickable: boolean;
  icon: IconName;
  iconClassName?: string;
  onClick?: () => void;
}

export const WidgetContent = forwardRef<HTMLButtonElement, WidgetContentProps>(
  function WidgetContent(
    { height, text, tooltipLabel, icon, iconClassName, isClickable, onClick },
    ref,
  ) {
    return (
      <Tooltip label={tooltipLabel} triggerClassName="w-full h-full">
        <button
          ref={ref}
          className={cn('absolute top-0 left-0 z-10 overflow-hidden', {
            'cursor-pointer hover:bg-gray-100': isClickable,
          })}
          style={{ height }}
          onClick={onClick}
          disabled={!isClickable}
        >
          <div className="flex items-center gap-1 px-2.5">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full">
              <Icon
                name={icon}
                className={cn('text-primary-500 size-7', iconClassName)}
              />
            </div>
            <Text
              className={cn(
                'ubuntu-font text-[0.9375rem] font-bold whitespace-nowrap',
                {
                  'select-none': isClickable,
                },
              )}
            >
              {text}
            </Text>
          </div>
        </button>
      </Tooltip>
    );
  },
);
