import { clampedNormalize } from '~/utils';

export const MAX_TILT_DEGREES = 20;
const MIN_TILT_ANGLE = 50;
const MAX_TILT_ANGLE = 150;

export const getButtonGradient = (
  rotateY: number,
  rotateX: number,
  isInsideButton = false,
) => {
  const gradientPosition = clampedNormalize(
    rotateY,
    -MAX_TILT_DEGREES,
    MAX_TILT_DEGREES,
    70,
    30,
  );
  const gradientAngle = clampedNormalize(
    rotateX * (Math.abs(rotateY) / MAX_TILT_DEGREES),
    -MAX_TILT_DEGREES,
    MAX_TILT_DEGREES,
    rotateY < 0 ? MIN_TILT_ANGLE : MAX_TILT_ANGLE,
    rotateY < 0 ? MAX_TILT_ANGLE : MIN_TILT_ANGLE,
  );

  const primary1 = isInsideButton
    ? 'var(--color-primary-700)'
    : 'var(--color-primary-800)';
  const primary2 = isInsideButton
    ? 'var(--color-primary-800)'
    : 'var(--color-primary-900)';
  const secondary1 = isInsideButton
    ? 'var(--color-secondary-600)'
    : 'var(--color-secondary-800)';
  const secondary2 = isInsideButton
    ? 'var(--color-secondary-500)'
    : 'var(--color-secondary-600)';

  const colors = [
    `var(--color-warning-200) -5%`,
    `${primary1} ${Math.min(gradientPosition - 20, 10)}%`,
    `${primary2} ${Math.min(gradientPosition - 10, 20)}%`,
    `var(--color-gray-800) ${gradientPosition}%`,
    `${secondary1} ${Math.max(gradientPosition + 10, 80)}%`,
    `${secondary2} ${Math.max(gradientPosition + 20, 90)}%`,
    `var(--color-warning-100) 110%`,
  ];

  return `linear-gradient(${gradientAngle}deg, ${colors.join(', ')})`;
};
