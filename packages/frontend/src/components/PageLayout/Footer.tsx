import { Text } from '~/primitives';
import { cn } from '~/utils';
import { useMediaQuery } from '~/hooks/useMediaQuery';

interface FooterProps {
  isFullWidth: boolean;
  hasShadow: boolean;
}

export const Footer = ({ isFullWidth, hasShadow }: FooterProps) => {
  const { isXSmallScreen } = useMediaQuery();

  return (
    <footer className={'relative z-5 bg-gray-300 px-6 pt-4 pb-5'}>
      {hasShadow && <div className="absolute inset-0 rotate-180 shadow-sm" />}
      <div
        className={cn('relative flex items-center justify-between gap-6', {
          'container mx-auto': !isFullWidth,
        })}
      >
        <Text className="whitespace-nowrap text-gray-700">
          Spretta © {new Date().getFullYear()}
        </Text>
        {!isXSmallScreen && (
          <Text className="text-gray-700">contact.spretta@gmail.com</Text>
        )}
      </div>
    </footer>
  );
};
