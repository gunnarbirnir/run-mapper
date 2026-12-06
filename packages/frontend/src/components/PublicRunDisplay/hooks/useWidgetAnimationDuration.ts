import { useMediaQuery } from '~/hooks/useMediaQuery';

const DEFAULT_WIDGET_ANIMATION_DURATION = 0.15;
const MOBILE_WIDGET_ANIMATION_DURATION = 0.1;

export const useWidgetAnimationDuration = () => {
  const { isSmallScreen } = useMediaQuery();

  const widgetAnimationDuration = isSmallScreen
    ? MOBILE_WIDGET_ANIMATION_DURATION
    : DEFAULT_WIDGET_ANIMATION_DURATION;

  return {
    widgetAnimationDuration,
    widgetAnimationDurationMs: widgetAnimationDuration * 1000,
  };
};
