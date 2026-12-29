import { useEffect, useState } from 'react';

/** Follows a value, but only after it has stopped changing. Avoids a request for every key press. */
export function useDebounced(value: string, milliseconds = 300): string {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), milliseconds);
    return () => clearTimeout(timer);
  }, [value, milliseconds]);
  return settled;
}
