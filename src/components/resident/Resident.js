import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { advance, createResident, enterLedge, WORLD_WIDTH } from './behavior';
import { paint } from './render';
import './Resident.css';

const Ledges = createContext(null);

export function ResidentLedge({ place, coffee = false }) {
  const register = useContext(Ledges);
  const ref = useRef(null);
  useLayoutEffect(() => register?.(ref.current), [register]);
  return <canvas ref={ref} className="resident-ledge" data-place={place}
    data-coffee={coffee} aria-hidden="true" />;
}

export function ResidentProvider({ active, children }) {
  const [actor] = useState(createResident);
  const [ledges, setLedges] = useState([]);
  const home = useRef(null);
  const register = useCallback(node => {
    setLedges(list => [...list, node]);
    return () => setLedges(list => list.filter(ledge => ledge !== node));
  }, []);

  useEffect(() => {
    if (!active || !ledges.length) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const visible = new Set();
    const header = document.querySelector('.header');
    let intersection;
    let current = null;
    let frame = 0;
    let last = 0;
    let disposed = false;
    const station = node => node.dataset.coffee === 'true';

    function clear(node) {
      if (!node) return;
      const ctx = node.getContext('2d');
      ctx.resetTransform();
      ctx.clearRect(0, 0, node.width, node.height);
    }

    function tick(time) {
      frame = requestAnimationFrame(tick);
      if (time - last < 1000 / 30) return;
      advance(actor, last ? Math.min((time - last) / 1000, 0.08) : 0, station(current));
      last = time;
      paint(current, actor, station(current), false);
    }

    function reconcile() {
      if (disposed) return;
      const available = !document.hidden && document.body.style.overflow !== 'hidden';
      let next = null;
      if (available) {
        const previous = home.current;
        if (visible.has(previous)) next = previous;
        else if (actor.activity !== 'coffee' || !ledges.includes(previous)) {
          // While brewing, the cup and machine stay at their physical location.
          next = [...visible].find(node => actor.activity !== 'coffee' || station(node));
        }
      }
      if (current !== next) {
        clear(current);
        current = next;
      }
      if (current) {
        if (current !== home.current) enterLedge(actor, station(current));
        home.current = current;
        paint(current, actor, station(current), motion.matches);
      }
      if (current && !motion.matches) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    }

    function observeVisibility() {
      intersection?.disconnect();
      visible.clear();
      const top = Math.ceil(header?.getBoundingClientRect().bottom || 0);
      intersection = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.97) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        reconcile();
      }, { rootMargin: '-' + top + 'px 0px 0px', threshold: [0, 0.97] });
      ledges.forEach(node => intersection.observe(node));
    }

    function noticePointer(event) {
      if (!current || motion.matches || event.pointerType === 'touch' || actor.activity !== 'rest') return;
      const box = current.getBoundingClientRect();
      const center = box.left + (actor.x + 10) / WORLD_WIDTH * box.width;
      if (Math.abs(event.clientX - center) < 72 && Math.abs(event.clientY - (box.top + box.height / 2)) < 54) {
        actor.facing = event.clientX < center ? -1 : 1;
        actor.glance = 1;
      }
    }

    const resize = new ResizeObserver(entries => {
      for (const { target, contentRect } of entries) {
        if (target === header) observeVisibility();
        else {
          const scale = Math.min(window.devicePixelRatio || 1, 3);
          target.width = Math.max(1, Math.round(contentRect.width * scale));
          target.height = Math.max(1, Math.round(contentRect.height * scale));
        }
      }
      reconcile();
    });
    if (header) resize.observe(header);
    ledges.forEach(node => resize.observe(node));
    observeVisibility();
    const overlays = new MutationObserver(reconcile);
    overlays.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    document.addEventListener('visibilitychange', reconcile);
    document.addEventListener('pointermove', noticePointer, { passive: true });
    motion.addEventListener('change', reconcile);
    return () => {
      disposed = true;
      clear(current);
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      overlays.disconnect();
      document.removeEventListener('visibilitychange', reconcile);
      document.removeEventListener('pointermove', noticePointer);
      motion.removeEventListener('change', reconcile);
    };
  }, [actor, active, ledges]);

  return <Ledges.Provider value={register}>{children}</Ledges.Provider>;
}
