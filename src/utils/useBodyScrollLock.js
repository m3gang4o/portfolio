import { useLayoutEffect } from 'react';

export default function useBodyScrollLock(locked) {
  useLayoutEffect(() => {
    if (!locked) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [locked]);
}
