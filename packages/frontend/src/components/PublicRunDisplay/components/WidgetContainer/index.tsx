import { motion } from 'motion/react';
import { useRef, type ReactNode } from 'react';

import { DEFAULT_EASING } from '~/constants';
import { type IconName } from '~/primitives';

import { useWidgetAnimationDuration } from '../../hooks/useWidgetAnimationDuration';
import type { WidgetBaseProps } from '../../types';
import { ModalContent } from './ModalContent';
import { WidgetContent } from './WidgetContent';
import { useWidgetSize } from './useWidgetSize';

interface WidgetContainerProps extends WidgetBaseProps {
  children?: ReactNode;
  title: string;
  text: string;
  icon: IconName;
  iconClassName?: string;
}

export const WidgetContainer = ({
  children,
  title,
  text,
  icon,
  widgetSizes,
  iconClassName,
  index,
  showGraphWhileActive = false,
  isActive = false,
  isOpen = false,
  isExpanded = false,
  isAnyOpen = false,
  publicRunDisplaySize,
  onOpen,
  onClose,
  setWidgetSizes,
}: WidgetContainerProps) => {
  const widgetRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { widgetAnimationDuration } = useWidgetAnimationDuration();
  const isClickable = Boolean(children && onOpen && !isAnyOpen);

  const {
    top,
    left,
    widgetWidth,
    widgetHeight,
    modalTop,
    modalLeft,
    modalWidth,
    modalHeight,
    isInitialized,
  } = useWidgetSize({
    index,
    isOpen,
    showGraphWhileActive,
    widgetSizes,
    publicRunDisplaySize,
    widgetRef,
    setWidgetSizes,
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration:
          // Does not apply on initial render or for last item
          index < widgetSizes.length - 1 ? widgetAnimationDuration : 0,
        ease: DEFAULT_EASING,
      }}
    >
      <motion.div
        ref={containerRef}
        animate={{
          top: isActive ? modalTop : top,
          left: isActive ? modalLeft : left,
          width: isActive ? modalWidth : widgetWidth,
          height: isActive ? modalHeight : widgetHeight,
        }}
        transition={{
          duration: isInitialized ? widgetAnimationDuration : 0,
          ease: DEFAULT_EASING,
        }}
        className="pointer-events-auto absolute isolate overflow-hidden rounded-xl bg-white shadow-md"
        style={{
          // 1000 to be above overlay, which is 100
          zIndex: isOpen ? 1000 : index,
        }}
      >
        {!isOpen && (
          <WidgetContent
            ref={widgetRef}
            text={text}
            tooltipLabel={title}
            height={widgetHeight}
            isClickable={isClickable}
            icon={icon}
            iconClassName={iconClassName}
            onClick={onOpen}
          />
        )}
        {isExpanded && (
          <ModalContent
            isOpen={isOpen}
            title={title}
            onClose={onClose}
            icon={icon}
            iconClassName={iconClassName}
          >
            {children}
          </ModalContent>
        )}
      </motion.div>
    </motion.div>
  );
};
