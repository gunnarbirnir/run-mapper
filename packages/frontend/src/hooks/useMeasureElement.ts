import { useEffect, useState, type RefObject } from 'react';

// Responds to the content changes, not just the viewport
export const useMeasureElement = (
  element: RefObject<HTMLElement>,
  dependencies: unknown[] = [],
) => {
  const [bounds, setBounds] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!element.current) return;

    const observer = new ResizeObserver(([entry]) => {
      setBounds({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });

    observer.observe(element.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [element, ...dependencies]);

  return bounds;
};
