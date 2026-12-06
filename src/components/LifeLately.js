import React, { useEffect, useId, useRef } from 'react';
import { earbuds, pilatesMat, icedCoffee, camera } from './lifeLatelySketches';
import './LifeLately.css';

const activities = [
  {
    label: 'on repeat', sketch: earbuds,
    detail: <a href="https://open.spotify.com/user/tmxdnqar2cro83bmp8q8gikyx?si=07d83064ce8e4132" target="_blank" rel="noopener noreferrer">spotify</a>,
  },
  {
    label: 'staying active', sketch: pilatesMat,
    detail: <>pilates, <a href="https://strava.app.link/0mDa1BZHD8b" target="_blank" rel="noopener noreferrer" aria-label="walking on Strava">walking</a></>,
  },
  {
    label: 'café hopping', sketch: icedCoffee, still: true,
    detail: <a href="https://beliapp.co/profile/megangao" target="_blank" rel="noopener noreferrer">beli</a>,
  },
  { label: 'behind the lens', sketch: camera, detail: 'photography, travel' },
];

function PencilSketch({ sketch, still }) {
  const texture = 'graphite-' + useId().replace(/:/g, '');
  return (
    <svg className="life-sketch" viewBox="0 0 96 74" aria-hidden="true" focusable="false"
      data-draw-on-scroll={still ? undefined : 'true'}>
      <defs>
        <filter id={texture} filterUnits="userSpaceOnUse" x="0" y="0" width="96" height="74">
          <feTurbulence type="fractalNoise" baseFrequency=".29 .5" numOctaves="2" seed="12" result="paper" />
          <feDisplacementMap in="SourceGraphic" in2="paper" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="marks" />
          <feColorMatrix in="paper" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 .55 .2 0 .14" />
          <feComposite in="marks" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${texture})`}>
        {sketch.lines.map((d, i) => <path key={d} d={d} pathLength="1" style={{ '--pass': i }} />)}
        <g className="pencil-shading">
          {sketch.shading.map((d, i) => (
            <path key={d} d={d} pathLength="1" style={{ '--pass': sketch.lines.length + i }} />
          ))}
        </g>
      </g>
    </svg>
  );
}

export default function LifeLately({ reducedMotion }) {
  const list = useRef(null);

  useEffect(() => {
    if (reducedMotion || !window.IntersectionObserver) return;
    const sketches = list.current.querySelectorAll('[data-draw-on-scroll]');
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.dataset.reveal = 'drawing';
          observer.unobserve(target);
        }
      }
    }, { threshold: 0.35 });

    for (const sketch of sketches) {
      sketch.dataset.reveal = 'waiting';
      observer.observe(sketch);
    }
    return () => {
      observer.disconnect();
      sketches.forEach(sketch => delete sketch.dataset.reveal);
    };
  }, [reducedMotion]);

  return (
    <section className="about-section life-lately" id="off-hours-title" aria-labelledby="life-lately">
      <div>
        <h2 id="life-lately">LIFE LATELY<span>...</span></h2>
        <ul ref={list}>
          {activities.map(({ label, detail, sketch, still }) => (
            <li key={label}>
              <PencilSketch sketch={sketch} still={still} />
              <div className="life-lately-note">
                <strong>{label}</strong>{' '}<span>{detail}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <img className="life-lately-photo" src="/media/life-lately-mirror.webp"
        alt="Megan sitting beside a lamp, reflected in a tiled mirror" width="1120" height="840"
        loading="lazy" decoding="async" />
    </section>
  );
}
