import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LuPause, LuPlay } from 'react-icons/lu';
import GalleryImages from './GalleryImages';

const reducedMotion = '(prefers-reduced-motion: reduce)';

export default function ExperiencePhotoStrip({ gallery }) {
  const viewport = useRef(null);
  const middle = useRef(null);
  const destination = useRef(null);
  const geometry = useRef({ width: 0, inset: 0 });
  const count = gallery.images.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia(reducedMotion).matches);
  const [visible, setVisible] = useState(false);

  useLayoutEffect(() => {
    const rail = viewport.current;
    function measure() {
      const width = middle.current.getBoundingClientRect().width;
      const inset = (rail.clientWidth - middle.current.firstElementChild.getBoundingClientRect().width) / 2;
      const old = geometry.current;
      if (!width || (old.width === width && old.inset === inset)) return;
      // Keep the same photo at the center as the rail and photo sizes change.
      const position = destination.current !== null ? 1 + destination.current / count
        : old.width ? (rail.scrollLeft + old.inset) / old.width : 1;
      geometry.current = { width, inset };
      rail.scrollLeft = position * width - inset;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(middle.current);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [count]);

  useEffect(() => {
    const preference = window.matchMedia(reducedMotion);
    const update = () => { if (preference.matches) setPlaying(false); };
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const rail = viewport.current;
    let inView = false;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.2;
      updateVisibility();
    }, { threshold: 0.2 });
    observer.observe(rail);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  function syncPosition() {
    const rail = viewport.current;
    const { width, inset } = geometry.current;
    if (!width) return;
    // The neighboring copies are identical at these offsets, including the final gap.
    if (rail.scrollLeft < 2) rail.scrollLeft += width;
    else if (rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2) rail.scrollLeft -= width;

    const position = (rail.scrollLeft + inset) / (width / count);
    const nearest = Math.round(position);
    const index = nearest % count;
    if (destination.current === null) setActiveIndex(index);
    else if (destination.current === index && Math.abs(nearest - position) * width / count < 1) {
      destination.current = null;
    }
  }

  function showPhoto(index) {
    const rail = viewport.current;
    const { width, inset } = geometry.current;
    if (!width) return;
    const animate = !window.matchMedia(reducedMotion).matches;
    destination.current = animate ? index : null;
    setActiveIndex(index);
    // Rebase onto the middle copy so advancing from the last photo always travels left.
    const stride = width / count;
    const copy = Math.floor((rail.scrollLeft + inset + stride / 2) / width);
    if (copy !== 1) rail.scrollLeft += (1 - copy) * width;
    const offset = index * stride - inset;
    // Use the nearest reachable copy so the last and first dots are neighbors.
    const targets = [offset, offset + width, offset + 2 * width]
      .filter(x => x >= 2 && x <= rail.scrollWidth - rail.clientWidth - 2);
    const [left] = targets.sort((a, b) => Math.abs(a - rail.scrollLeft) - Math.abs(b - rail.scrollLeft));
    rail.scrollTo({ left, behavior: animate ? 'smooth' : 'instant' });
  }

  function browseManually() {
    destination.current = null;
    setPlaying(false);
  }

  function selectPhoto(index) {
    setPlaying(false);
    showPhoto(index);
  }

  function togglePlayback() {
    if (!playing) showPhoto(activeIndex);
    setPlaying(!playing);
  }

  return (
    <section className="experience-chapter experience-gallery" aria-label={gallery.heading}>
      <h2>{gallery.heading}</h2>
      <div className="experience-photo-rail" ref={viewport} onScroll={syncPosition}
        role="group" aria-label="Internship photos" tabIndex={0}
        onPointerDown={browseManually} onFocus={browseManually}
        onWheel={event => { if (event.deltaX || event.shiftKey) browseManually(); }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const direction = event.key === 'ArrowLeft' ? -1 : 1;
            selectPhoto((activeIndex + direction + count) % count);
          }
        }}>
        {[-1, 0, 1].map(copy => (
          <div key={copy} className="experience-photo-set" ref={copy === 0 ? middle : null}
            aria-hidden={copy !== 0 || undefined}>
            <GalleryImages images={gallery.images} tabIndex={copy === 0 ? undefined : -1} />
          </div>
        ))}
      </div>
      <div className="experience-gallery-controls">
        <div className="experience-gallery-dots" role="group" aria-label="Choose a photo"
          data-playing={playing} data-visible={visible}>
          {gallery.images.map(({ src, alt }, index) => (
            <button type="button" key={src} aria-label={`Show photo ${index + 1} of ${count}. ${alt}`}
              aria-current={index === activeIndex ? 'true' : undefined} data-distance={Math.abs(activeIndex - index)}
              onClick={() => selectPhoto(index)}>
              <span aria-hidden="true"><i onAnimationEnd={() => {
                if (playing && activeIndex === index) showPhoto((index + 1) % count);
              }} /></span>
            </button>
          ))}
        </div>
        <button className="experience-gallery-playback" type="button" aria-label={playing ? 'Pause photo motion' : 'Play photo motion'} onClick={togglePlayback}>
          {playing ? <LuPause aria-hidden="true" /> : <LuPlay aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
