import { createContext, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Routes, useLocation, useNavigationType } from 'react-router-dom';

export function canAnimateExperience() {
  return !!document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isPlainClick(event) {
  return !event.defaultPrevented && event.button === 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export const ExperienceReturnContext = createContext(null);

export function restoreExperience({ origin, animated }) {
  const row = document.getElementById(origin.rowId);
  if (!row) return;

  const viewport = document.documentElement;
  const rect = row.getBoundingClientRect();
  const fitsViewport = origin.rowTop < viewport.clientHeight && origin.rowTop + rect.height > 0;
  const top = fitsViewport ? origin.rowTop : Math.max(0, (viewport.clientHeight - rect.height) / 2);
  window.scrollBy({ top: rect.top - top, behavior: 'instant' });
  row.focus({ preventScroll: true });

  if (!animated) return;
  const preview = row.querySelector('.experience-preview');
  if (origin.preview && preview.offsetWidth) {
    const x = Math.max(0, Math.min(origin.preview.x, viewport.clientWidth - preview.offsetWidth));
    const y = Math.max(0, Math.min(top + origin.preview.offsetY, viewport.clientHeight - preview.offsetHeight));
    preview.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    row.dataset.returning = 'preview';
  } else {
    row.dataset.returning = 'row';
  }
}

export default function ExperienceRoutes({ children }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const committed = useRef(location);
  const [screen, setScreen] = useState({ location });

  useLayoutEffect(() => {
    const startsAtTop = location.pathname === '/' || location.pathname === '/about';
    if (screen.location === location && navigationType !== 'POP' && startsAtTop && !location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [screen.location, location, navigationType]);

  useLayoutEffect(() => {
    const previous = committed.current;
    if (previous === location) return;
    const saved = previous.state?.experienceOrigin;
    const origin = saved?.listKey === location.key ? saved : null;
    const animated = !!origin && canAnimateExperience();
    function commit() {
      committed.current = location;
      setScreen({ location, origin, animated });
    }
    if (!animated) {
      commit();
      return;
    }

    // The URL has already popped. Keep the case study mounted for its outgoing snapshot.
    const root = document.documentElement;
    root.classList.add('closing-experience');
    let cancelled = false;
    const transition = document.startViewTransition(() => {
      if (!cancelled) flushSync(commit);
    });
    function finish() {
      root.classList.remove('closing-experience');
      const row = document.getElementById(origin.rowId);
      if (row) delete row.dataset.returning;
    }
    transition.finished.then(() => { if (!cancelled) finish(); });
    return () => {
      cancelled = true;
      transition.skipTransition();
      finish();
    };
  }, [location]);

  return (
    <ExperienceReturnContext.Provider value={screen.origin ? screen : null}>
      <Routes location={screen.location}>{children}</Routes>
    </ExperienceReturnContext.Provider>
  );
}
