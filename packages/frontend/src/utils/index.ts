import { ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

export const getCssVariableValue = (variable: string) => {
  try {
    const styles = getComputedStyle(document.documentElement);
    return styles.getPropertyValue(variable);
  } catch {
    return '';
  }
};

export const areCssVariablesLoaded = () => {
  return getCssVariableValue('--color-primary-500') !== '';
};

export const convertRemToPixels = (rem: string) => {
  try {
    const remNum = parseFloat(rem.replace('rem', ''));
    return (
      remNum * parseFloat(getComputedStyle(document.documentElement).fontSize)
    );
  } catch {
    return 0;
  }
};

const BASE_SPACING = 0.25;

export const spacingRem = (factor: number) => {
  return `${BASE_SPACING * factor}rem`;
};

export const spacingPx = (factor: number) => {
  try {
    const spacingVal = BASE_SPACING * factor;

    return (
      spacingVal *
      parseFloat(getComputedStyle(document.documentElement).fontSize)
    );
  } catch {
    return 0;
  }
};

const toFixedFloor = (num: number, decimals: number) => {
  const factor = Math.pow(10, decimals);
  return Math.floor(num * factor) / factor;
};

export const formatNumber = (
  num: number,
  maxDecimals: number = 1,
  floor: boolean = false,
) => {
  if (floor) {
    return toFixedFloor(num, maxDecimals);
  }
  return parseFloat(num.toFixed(maxDecimals));
};

export const roundNumber = (value: number, decimals: number): number => {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
};

export const formatDate = (date: string) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
};

export const getFieldError = (field: {
  state: {
    meta: {
      isTouched: boolean;
      isBlurred: boolean;
      errors: ({ message: string } | undefined)[];
    };
  };
  form: { state: { submissionAttempts: number } };
}) => {
  return (field.state.meta.isTouched && field.state.meta.isBlurred) ||
    field.form.state.submissionAttempts > 0
    ? field.state.meta.errors[0]?.message
    : undefined;
};

export const generateId = (): string => {
  return crypto.randomUUID();
};

export const getRunBasePath = (
  run: { id: string; publicSlug: string },
  isPreview: boolean,
) => {
  return isPreview ? `/run/preview/${run.id}` : `/run/${run.publicSlug}`;
};

export const copyToClipboard = (text: string) => {
  navigator.clipboard.writeText(text);
};

export const formatDocumentTitle = (title: string) => {
  return title ? `Spretta - ${title}` : 'Spretta';
};

export const isTouchDevice = () => {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
};

export const clamp = (value: number, min = 0, max = 1) => {
  if (min > max) {
    [min, max] = [max, min];
  }

  return Math.max(min, Math.min(max, value));
};

export const normalize = (
  number: number,
  currentScaleMin: number,
  currentScaleMax: number,
  newScaleMin = 0,
  newScaleMax = 1,
) => {
  const standardNormalization =
    (number - currentScaleMin) / (currentScaleMax - currentScaleMin);

  return (newScaleMax - newScaleMin) * standardNormalization + newScaleMin;
};

export const clampedNormalize = (
  value: number,
  currentScaleMin: number,
  currentScaleMax: number,
  newScaleMin = 0,
  newScaleMax = 1,
) => {
  return clamp(
    normalize(
      value,
      currentScaleMin,
      currentScaleMax,
      newScaleMin,
      newScaleMax,
    ),
    newScaleMin,
    newScaleMax,
  );
};

export const isSafari = () => {
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
};
