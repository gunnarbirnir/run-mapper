import { Switch as BaseUiSwitch } from '@base-ui/react/switch';

interface SwitchProps {
  children: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const Switch = ({ children, checked, onChange }: SwitchProps) => {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-normal text-gray-900">
      <BaseUiSwitch.Root
        checked={checked}
        onCheckedChange={onChange}
        className="flex h-5 w-9 shrink-0 rounded-full border border-gray-800 bg-white p-0.5 transition-colors duration-150 ease-[ease] focus-visible:outline-2 focus-visible:outline-offset-2 data-checked:bg-gray-800"
      >
        <BaseUiSwitch.Thumb className="size-3.5 rounded-full bg-gray-800 transition-[translate,background-color] duration-150 ease-[ease] data-checked:translate-x-4 data-checked:bg-white" />
      </BaseUiSwitch.Root>
      {children}
    </label>
  );
};
