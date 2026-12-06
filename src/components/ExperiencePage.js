import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isPlainClick } from './ExperienceRoutes';
import { SkillsFact, SkillText } from './SkillText';
import ExperiencePhotoStrip from './ExperiencePhotoStrip';
import './ExperiencePage.css';

function LaptopFrame({ children }) {
  return (
    <div className="experience-laptop">
      <img src="/media/experience/macbook-frame.png" alt="" width="800" height="489" />
      {children}
    </div>
  );
}

function DesignPreview({ href, label, views }) {
  const [index, setIndex] = useState(0);
  const view = views[index];
  return (
    <div className="experience-demo">
      {views.length > 1 && (
        <div className="experience-view-picker" role="group" aria-label="Preview views">
          {views.map((item, i) => (
            <button type="button" key={item.src} aria-pressed={index === i} onClick={() => setIndex(i)}>{item.label}</button>
          ))}
        </div>
      )}
      <a className="experience-design-link" href={href} target="_blank" rel="noreferrer">
        <figure>
          <LaptopFrame>
            <img className="experience-design-screen" src={view.src} alt={view.alt} loading="lazy" />
          </LaptopFrame>
          <figcaption>{label} <span aria-hidden="true">↗</span></figcaption>
        </figure>
      </a>
    </div>
  );
}

function UseCaseTable({ heading, rows }) {
  return (
    <table className="experience-use-cases" aria-label={heading} role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">Use case</th>
          <th scope="col" role="columnheader">What it means</th>
          <th scope="col" role="columnheader">Still to validate</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map(({ name, meaning, validation }) => (
          <tr key={name} role="row">
            <th scope="row" role="rowheader">{name}</th>
            <td role="cell"><span aria-hidden="true">What it means</span>{meaning}</td>
            <td role="cell"><span aria-hidden="true">Still to validate</span>{validation}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LaptopDemo({ video, label }) {
  const playerRef = useRef(null);

  useEffect(() => {
    const player = playerRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;
    let resumeOnEntry = true;

    function updatePlayback() {
      if (!inView || reducedMotion.matches) {
        player.pause();
      } else if (resumeOnEntry) {
        // The native controls remain available if a browser declines autoplay.
        player.play().catch(() => {});
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      const visible = entry.intersectionRatio >= 0.25;
      if (visible === inView) return;
      // Preserve a visitor's manual pause when they scroll away and back.
      if (inView) resumeOnEntry = !player.paused;
      inView = visible;
      updatePlayback();
    }, { threshold: 0.25 });

    observer.observe(player);
    reducedMotion.addEventListener('change', updatePlayback);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener('change', updatePlayback);
      player.pause();
    };
  }, [video.src]);

  return (
    <figure className="experience-demo">
      <LaptopFrame>
        <video ref={playerRef} controls muted loop playsInline preload="none"
          poster={video.poster} src={video.src} aria-label={label}>
          <a href={video.src}>Open the recording</a>
        </video>
      </LaptopFrame>
      <figcaption>{video.caption}</figcaption>
    </figure>
  );
}

export default function ExperiencePage({ experience }) {
  const heading = useRef(null);
  const { state } = useLocation();
  const navigate = useNavigate();

  function backToExperience(event) {
    if (state?.experienceOrigin && isPlainClick(event)) {
      event.preventDefault();
      navigate(-1);
    }
  }

  useLayoutEffect(() => {
    const previousTitle = document.title;
    document.title = `${experience.headline} · Megan Gao`;
    heading.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return () => { document.title = previousTitle; };
  }, [experience]);

  return (
    <main className="experience-page">
      <Link className="experience-back" to="/#experience" onClick={backToExperience}><span aria-hidden="true">←</span> Experience</Link>
      <header className="experience-intro">
        <div>
          <p className="experience-byline">{experience.company}</p>
          <h1 ref={heading} tabIndex={-1}>{experience.headline}</h1>
          <p className="experience-lead"><SkillText>{experience.intro}</SkillText></p>
        </div>
        <dl className="experience-facts">
          <div><dt>Role</dt><dd>{experience.title}</dd></div>
          <div><dt>When</dt><dd>{experience.date}</dd></div>
          <div><dt>Where</dt><dd>{experience.location}</dd></div>
          <SkillsFact skills={experience.skillSummary} />
        </dl>
      </header>
      {experience.sections.map(({ heading, paragraphs, video, image, design, links, useCases }) => {
        const hasMedia = video || image || design;
        return (
          <section className={`experience-chapter${hasMedia ? ' with-media' : ''}`} key={heading}>
            <h2>{heading}</h2>
            {hasMedia && (
              <div className="experience-media">
                {video && <LaptopDemo video={video} label={heading} />}
                {design && <DesignPreview {...design} />}
                {image && (
                  <figure className="experience-photo">
                    <img src={image.src} alt={image.alt} loading="lazy" />
                    <figcaption>{image.caption}</figcaption>
                  </figure>
                )}
              </div>
            )}
            <div className="experience-prose">
              {paragraphs?.map(paragraph => <p key={paragraph}><SkillText>{paragraph}</SkillText></p>)}
              {useCases && <UseCaseTable heading={heading} rows={useCases} />}
              {links && (
                <ul className="experience-resources">
                  {links.map(({ href, label }) => (
                    <li key={href}><a href={href} target="_blank" rel="noreferrer">{label} <span aria-hidden="true">↗</span></a></li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      })}
      {experience.gallery && <ExperiencePhotoStrip gallery={experience.gallery} />}
      {experience.sections.length > 1 && (
        <Link className="experience-back" to="/#experience" onClick={backToExperience}><span aria-hidden="true">←</span> All experience</Link>
      )}
    </main>
  );
}
