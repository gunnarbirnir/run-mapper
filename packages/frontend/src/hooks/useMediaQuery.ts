import { convertRemToPixels } from '~/utils';

import { useWindowDimensions } from '~/hooks/useWindowDimensions';

// Note: not synced with Tailwind containers
const X_SMALL_SCREEN_WIDTH = '25rem';
const SMALL_SCREEN_WIDTH = '32rem';
const MEDIUM_SCREEN_WIDTH = '48rem';
const LARGE_SCREEN_WIDTH = '64rem';
const X_LARGE_SCREEN_WIDTH = '80rem';

export const useMediaQuery = () => {
  const { width: windowWidth } = useWindowDimensions();

  return {
    isXSmallScreen: windowWidth < convertRemToPixels(X_SMALL_SCREEN_WIDTH),
    isSmallScreen: windowWidth < convertRemToPixels(SMALL_SCREEN_WIDTH),
    isMediumScreen: windowWidth < convertRemToPixels(MEDIUM_SCREEN_WIDTH),
    isLargeScreen: windowWidth < convertRemToPixels(LARGE_SCREEN_WIDTH),
    isXLargeScreen: windowWidth < convertRemToPixels(X_LARGE_SCREEN_WIDTH),
  };
};
