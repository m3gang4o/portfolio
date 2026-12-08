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

// Each tile is one native 1280 × 720 frame of the 24 fps clip.
const frameCount = 193;
const tilesAcross = 3;
const framesPerSheet = tilesAcross * tilesAcross;

function createFrameRenderer(layer, onError) {
  let sheet;
  let sheetIndex = -1;
  let frameIndex;
  function paint() {
    if (!sheet.complete || !sheet.naturalWidth) return;
    const tile = frameIndex % framesPerSheet;
    const step = 100 / (tilesAcross - 1);
    layer.style.backgroundImage = `url("${sheet.src}")`;
    layer.style.backgroundSize = `${tilesAcross * 100}% ${tilesAcross * 100}%`;
    layer.style.backgroundPosition = `${(tile % tilesAcross) * step}% ${Math.floor(tile / tilesAcross) * step}%`;
  }
  function disconnect() {
    if (sheet) sheet.onload = sheet.onerror = null;
  }
  return {
    seek(progress) {
      const next = Math.min(frameCount - 1, Math.floor(progress * frameCount));
      if (next === frameIndex) return;
      frameIndex = next;
      const nextSheet = Math.floor(next / framesPerSheet);
      if (nextSheet !== sheetIndex) {
        disconnect();
        sheetIndex = nextSheet;
        sheet = new Image();
        sheet.onload = paint;
        sheet.onerror = onError;
        sheet.src = `/landing/frames/${sheetIndex}.webp`;
      }
      paint();
    },
    disconnect,
  };
}

export default function PaintingLanding() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const framesRef = useRef(null);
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
    const controller = new AbortController();
    let clipUrl;
    let frameRenderer;
    let seekTimer = 0;

    function clearSeekTimer() {
      clearTimeout(seekTimer);
      seekTimer = 0;
    }

    function showImageFrames() {
      if (!frameRenderer) {
        const layer = framesRef.current;
        // The opening portrait covers a discarded video surface while the sheet loads.
        layer.hidden = false;
        frameRenderer = createFrameRenderer(layer, () => setMediaFailed(true));
      }
      frameRenderer.seek(target);
    }

    function watchSeek() {
      if (seekTimer) return;
      seekTimer = window.setTimeout(() => {
        seekTimer = 0;
        if (document.hidden) return;
        showImageFrames();
      }, 1500);
    }

    // Keep the short clip available for random seeks when Safari resumes its decoder.
    async function loadClip() {
      try {
        const response = await fetch(artwork.video, { signal: controller.signal });
        if (!response.ok) throw new Error('Landing video unavailable');
        const clip = await response.blob();
        if (controller.signal.aborted) return;
        clipUrl = URL.createObjectURL(clip);
        video.src = clipUrl;
      } catch {
        if (!controller.signal.aborted) video.src = artwork.video;
      }
    }

    // Keep only the latest target while the decoder is busy. The seeked event
    // applies it even when scrolling has already stopped.
    function seek() {
      if (frameRenderer) {
        frameRenderer.seek(target);
        return;
      }
      if (video.readyState < video.HAVE_METADATA || !Number.isFinite(video.duration) || video.seeking) {
        if (target > 0) watchSeek();
        return;
      }
      clearSeekTimer();
      const time = Math.min(target * video.duration, Math.max(0, video.duration - 0.001));
      if (Math.abs(video.currentTime - time) < 0.001) return;
      video.currentTime = time;
      watchSeek();
    }

    function update() {
      const bounds = track.getBoundingClientRect();
      const distance = bounds.height - stage.getBoundingClientRect().height;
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
      if (!document.hidden && !frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          update();
        });
      }
    }

    function syncVisibility() {
      clearSeekTimer();
      cancelAnimationFrame(frame);
      frame = 0;
      // Safari can discard the visible frame without firing a seek or error event.
      showImageFrames();
      if (document.hidden) return;
      update();
      schedule();
    }

    function restorePage(event) {
      if (event.persisted) syncVisibility();
    }

    function mediaError() {
      if (video.error && !frameRenderer) {
        clearSeekTimer();
        showImageFrames();
      }
    }

    function seeked() {
      clearSeekTimer();
      schedule();
    }

    video.addEventListener('loadedmetadata', schedule);
    video.addEventListener('loadeddata', schedule);
    video.addEventListener('canplay', schedule);
    video.addEventListener('seeked', seeked);
    video.addEventListener('error', mediaError);
    document.addEventListener('visibilitychange', syncVisibility);
    window.addEventListener('pageshow', restorePage);
    // A real scroll may arrive before Safari restarts animation callbacks.
    window.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    observer.observe(track);
    loadClip();
    if (document.hidden) syncVisibility();
    else update();

    return () => {
      cancelAnimationFrame(frame);
      clearSeekTimer();
      frameRenderer?.disconnect();
      controller.abort();
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('pageshow', restorePage);
      document.removeEventListener('visibilitychange', syncVisibility);
      video.removeEventListener('error', mediaError);
      video.removeEventListener('loadedmetadata', schedule);
      video.removeEventListener('loadeddata', schedule);
      video.removeEventListener('canplay', schedule);
      video.removeEventListener('seeked', seeked);
      if (clipUrl) URL.revokeObjectURL(clipUrl);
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
            <>
              <div ref={framesRef} className="painting-art painting-frames" hidden aria-hidden="true"
                style={{ backgroundImage: `url("${artwork.poster}")` }} />
              <video ref={videoRef} className="painting-art"
                poster={artwork.poster} preload="auto" muted playsInline disablePictureInPicture
                aria-hidden="true" />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
