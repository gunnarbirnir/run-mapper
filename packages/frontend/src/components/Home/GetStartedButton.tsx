import { useEffect, useRef } from 'react';

import { Button, Icon } from '~/primitives';
import { clampedNormalize, spacingPx, isSafari } from '~/utils';

import { getButtonGradient, MAX_TILT_DEGREES } from './utils';

interface GetStartedButtonProps {
  isLoggedIn?: boolean;
}

const BUTTON_ID = 'get-started-button';

export const GetStartedButton = ({
  isLoggedIn = false,
}: GetStartedButtonProps) => {
  const buttonContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const buttonContainer = buttonContainerRef.current;
    const buttonElement = document.querySelector<HTMLDivElement>(
      `#${BUTTON_ID}`,
    );
    const tiltRangeX = spacingPx(50);
    const tiltRangeY = spacingPx(25);

    if (!buttonContainer || !buttonElement) {
      return;
    }

    const setButtonTilt = (cursorX: number, cursorY: number) => {
      const boundingBox = buttonContainer.getBoundingClientRect();
      const centerX = boundingBox.left + boundingBox.width / 2;
      const centerY = boundingBox.top + boundingBox.height / 2;
      const deltaX = cursorX - centerX;
      const deltaY = cursorY - centerY;

      const tiltEnabled =
        Math.abs(deltaX) < tiltRangeX && Math.abs(deltaY) < tiltRangeY;
      const isInsideButton =
        cursorX >= boundingBox.left &&
        cursorX <= boundingBox.right &&
        cursorY >= boundingBox.top &&
        cursorY <= boundingBox.bottom;

      const rotateY = tiltEnabled
        ? clampedNormalize(
            deltaX,
            -tiltRangeX,
            tiltRangeX,
            -MAX_TILT_DEGREES,
            MAX_TILT_DEGREES,
          )
        : 0;
      const rotateX = tiltEnabled
        ? clampedNormalize(
            deltaY,
            -tiltRangeY,
            tiltRangeY,
            MAX_TILT_DEGREES,
            -MAX_TILT_DEGREES,
          )
        : 0;

      buttonContainer.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      buttonContainer.style.transition = tiltEnabled
        ? 'transform 0.1s linear'
        : 'transform 0.5s ease-out';
      buttonElement.style.background = getButtonGradient(
        rotateY,
        rotateX,
        isInsideButton,
      );
    };

    const handlePointerMove = (event: PointerEvent) => {
      const cursorX = event.clientX;
      const cursorY = event.clientY;
      setButtonTilt(cursorX, cursorY);
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (event.relatedTarget instanceof HTMLIFrameElement) {
        setButtonTilt(0, 0);
      }
    };

    setButtonTilt(0, 0);

    if (!isSafari()) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerout', handlePointerOut);

      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerout', handlePointerOut);
      };
    }
  }, []);

  return (
    <div ref={buttonContainerRef} className="relative">
      <Button
        id={BUTTON_ID}
        linkTo={isLoggedIn ? '/runs' : '/auth/signup'}
        className="transition-all duration-100 hover:scale-103 active:scale-98"
      >
        Get started now
        <Icon name="arrow" className="size-5 rotate-90" />
      </Button>
    </div>
  );
};
