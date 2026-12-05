import { useEffect, useState } from 'react';

export const useFontLoaded = (
  fontFamily: 'Inter' | 'Ubuntu Sans' = 'Inter',
) => {
  const [isFontLoaded, setIsFontLoaded] = useState(() =>
    document.fonts.check(`16px "${fontFamily}"`),
  );

  useEffect(() => {
    if (isFontLoaded) {
      return;
    }

    let cancelled = false;

    document.fonts.ready.then(() => {
      if (!cancelled) {
        setIsFontLoaded(document.fonts.check(`16px "${fontFamily}"`));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isFontLoaded, fontFamily]);

  return isFontLoaded;
};
