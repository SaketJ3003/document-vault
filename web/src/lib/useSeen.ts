import { useEffect, useRef, useState } from 'react';

/** Becomes true once the element is on the screen, or almost. Used to load only what somebody looks at. */
export function useSeen<T extends Element>() {
  const element = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!element.current) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(element.current);
    return () => observer.disconnect();
  }, []);

  return { element, seen };
}
