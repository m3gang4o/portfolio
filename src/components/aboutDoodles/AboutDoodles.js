import React, { useId, useLayoutEffect, useRef } from 'react';
import { doodles, drawingStrokes } from './doodles';
import './AboutDoodles.css';

const clamp = value => Math.max(0, Math.min(1, value));

function AnimatedDoodle({ doodle, reducedMotion }) {
  const anchor = useRef(null);
  const movingPart = useRef(null);
  const animation = useRef(null);
  const id = 'doodle-' + useId().replace(/:/g, '');
  const { motion, compact } = doodle;

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const node = anchor.current;
    const [start, end] = doodle.scroll;
    let frame = 0;
    let lastTime = 0;
    let measure = true;

    function scrollProgress() {
      const relativeTop = node.getBoundingClientRect().top / window.innerHeight;
      return clamp((start - relativeTop) / (start - end));
    }

    let target = scrollProgress();
    let progress = target;

    function paint() {
      node.style.setProperty('--draw', progress.toFixed(5));
      node.dataset.drawn = String(progress === 1);
      if (progress < 1) animation.current?.cancel();
    }

    function update(time) {
      frame = 0;
      if (measure) {
        target = scrollProgress();
        measure = false;
      }
      const elapsed = lastTime ? time - lastTime : 16;
      lastTime = time;
      progress += (target - progress) * (1 - Math.exp(-elapsed / 55));
      if (Math.abs(target - progress) < 0.001) progress = target;
      paint();
      if (progress !== target) frame = requestAnimationFrame(update);
      else lastTime = 0;
    }

    function schedule() {
      measure = true;
      if (!frame) frame = requestAnimationFrame(update);
    }

    paint();
    const observer = new ResizeObserver(schedule);
    observer.observe(node.closest('.about-content'));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      animation.current?.cancel();
      animation.current = null;
    };
  }, [doodle, reducedMotion]);

  function reactToPointer() {
    if (reducedMotion || anchor.current.dataset.drawn !== 'true' ||
        animation.current?.playState === 'running') return;
    animation.current = movingPart.current.animate(
      motion.poses.map(transform => ({ transform })),
      { duration: motion.duration, easing: 'ease-in-out' }
    );
  }

  return (
    <div ref={anchor} className="about-doodle" aria-hidden="true"
      data-doodle={doodle.id} data-side={doodle.side} data-compact-side={compact?.side}
      style={{
        '--doodle-size': doodle.size + 'px', '--doodle-gap': doodle.gap,
        '--doodle-top': doodle.top, '--doodle-tilt': doodle.rotation + 'deg',
        '--compact-size': compact?.size + 'px', '--compact-inset': compact?.inset,
        '--compact-top': compact?.top,
      }}>
      {reducedMotion ? <img className="doodle-art" src={doodle.image} alt="" /> : (
        <svg className="doodle-art" viewBox="0 0 100 100" focusable="false"
          onPointerEnter={event => { if (event.pointerType === 'mouse') reactToPointer(); }}
          onPointerUp={event => { if (event.pointerType !== 'mouse') reactToPointer(); }}>
          <defs>
            <image id={id + '-art'} href={doodle.image} width="100" height="100" />
            <clipPath id={id + '-part'}><path d={motion.part} /></clipPath>
            <clipPath id={id + '-body'}>
              <path d={'M-1 -1 H101 V101 H-1 Z ' + motion.part} clipRule="evenodd" />
            </clipPath>
            <mask id={id + '-mask'} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              {drawingStrokes(doodle).map(({ path, width, from, to }) => (
                <path key={path} className="doodle-pencil-stroke" d={path} fill="none"
                  stroke="white" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
                  pathLength="1" strokeDasharray="1 2"
                  style={{ '--start': from, '--speed': 1 / (to - from) }} />
              ))}
            </mask>
          </defs>
          <g className="doodle-reveal" mask={`url(#${id}-mask)`}>
            <use href={'#' + id + '-art'} clipPath={`url(#${id}-body)`} />
            <g ref={movingPart} style={{ transformOrigin: motion.pivot }}>
              <use href={'#' + id + '-art'} clipPath={`url(#${id}-part)`} />
            </g>
          </g>
        </svg>
      )}
    </div>
  );
}

export default function AboutDoodles({ section, reducedMotion }) {
  return doodles.filter(doodle => doodle.section === section).map(doodle => (
    <AnimatedDoodle key={doodle.id} doodle={doodle} reducedMotion={reducedMotion} />
  ));
}
