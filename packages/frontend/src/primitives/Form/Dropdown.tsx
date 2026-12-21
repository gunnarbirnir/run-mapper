import { cn } from '~/utils';

import { Dropdown as DropdownComponent, type DropdownProps } from '../Dropdown';
import { Text } from '../Text';
import { InputLabel } from './InputLabel';
import { TooltipSide } from '../Tooltip';

interface DropdownInputProps extends Omit<DropdownProps, 'onChange' | 'id'> {
  id: string;
  label: string;
  error?: string;
  infoText?: string;
  tooltipSide?: TooltipSide;
  containerClassName?: string;
  labelClassName?: string;
  itemClassName?: string;
  onChange?: (value: string) => void;
}

export const DropdownInput = ({
  id,
  label,
  error,
  infoText,
  tooltipSide,
  className,
  containerClassName,
  labelClassName,
  popupClassName,
  itemClassName,
  onChange,
  ...props
}: DropdownInputProps) => {
  return (
    <div className={containerClassName}>
      <InputLabel
        htmlFor={id}
        className={labelClassName}
        infoText={infoText}
        tooltipSide={tooltipSide}
      >
        {label}
      </InputLabel>
      <DropdownComponent
        {...props}
        align="start"
        className={cn(
          'w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900',
          { 'border-error-600': error },
          className,
        )}
        popupClassName={cn(
          'w-(--anchor-width) rounded bg-white text-gray-900 shadow-md border border-gray-300',
          popupClassName,
        )}
        onChange={(val) => {
          onChange?.(val ?? '');
        }}
        itemClassName={itemClassName}
      />
      {error && <Text className="text-error-600 mt-2 text-xs">{error}</Text>}
    </div>
  );
};
