import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './PaintingLanding.css';

const artwork = {
  video: '/landing/landing.mp4',
  poster: '/landing/landing.jpg',
  scrollDistance: '110svh',
};

const clamp = value => Math.max(0, Math.min(1, value));
const smoothstep = value => value * value * (3 - 2 * value);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)');

export default function PaintingLanding() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const [reduceMotion, setReduceMotion] = useState(() => reducedMotion().matches);
  const [mediaFailed, setMediaFailed] = useState(false);
  const still = reduceMotion || mediaFailed;

  useLayoutEffect(() => {
    const header = document.querySelector('.header');
    const measure = () => trackRef.current.style.setProperty(
      '--header-bottom', header.getBoundingClientRect().bottom + 'px'
    );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = reducedMotion();
    const update = () => setReduceMotion(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (still) return;
    const video = videoRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const header = document.querySelector('.header');
    let frame = 0;
    let target = 0;
    let lastOpacity = 1;
    let seekStarted = 0;
    let slowSeeks = 0;
    const fallback = () => setMediaFailed(true);
    let timeout = window.setTimeout(fallback, 10000);

    // Keep only the latest target while the decoder is busy. The seeked event
    // applies it even when scrolling has already stopped.
    function seek() {
      if (video.readyState < 2 || !Number.isFinite(video.duration) || video.seeking) return;
      const time = Math.min(target * video.duration, Math.max(0, video.duration - 0.001));
      if (Math.abs(video.currentTime - time) < 0.001) return;
      seekStarted = performance.now();
      video.currentTime = time;
      clearTimeout(timeout);
      timeout = window.setTimeout(fallback, 2000);
    }

    function update() {
      frame = 0;
      const bounds = track.getBoundingClientRect();
      const distance = bounds.height - stage.offsetHeight;
      target = clamp(-bounds.top / Math.max(1, distance));

      // Keep the final frame visible at release. Fade with the portion of the
      // painting that scrolls behind the header, in either direction.
      const visibleHeight = bounds.bottom - header.getBoundingClientRect().bottom;
      const opacity = smoothstep(clamp(visibleHeight / Math.max(1, video.clientHeight)));
      if (opacity !== lastOpacity) {
        stage.style.setProperty('--paint-opacity', opacity);
        lastOpacity = opacity;
      }
      seek();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function ready() {
      clearTimeout(timeout);
      schedule();
    }

    function seeked() {
      clearTimeout(timeout);
      slowSeeks = performance.now() - seekStarted > 350 ? slowSeeks + 1 : 0;
      if (slowSeeks >= 3) fallback();
      else schedule();
    }

    video.addEventListener('loadeddata', ready);
    video.addEventListener('seeked', seeked);
    window.addEventListener('scroll', schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    observer.observe(track);
    if (video.readyState >= 2) ready();
    update();

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      video.removeEventListener('loadeddata', ready);
      video.removeEventListener('seeked', seeked);
      stage.style.removeProperty('--paint-opacity');
    };
  }, [still]);

  return (
    <section ref={trackRef} className="painting-landing" data-still={still}
      aria-label="A painted figure separates into curved, floating fragments"
      style={{ '--scroll-distance': artwork.scrollDistance }}>
      <div className="painting-stage" ref={stageRef}>
        <div className="painting-paper">
          {still ? (
            <img className="painting-art" src={artwork.poster} alt="Painted figure wearing sunglasses and black trousers" />
          ) : (
            <video ref={videoRef} className="painting-art" src={artwork.video}
              poster={artwork.poster} preload="auto" muted playsInline disablePictureInPicture
              aria-hidden="true" onError={() => setMediaFailed(true)} />
          )}
        </div>
      </div>
    </section>
  );
}
