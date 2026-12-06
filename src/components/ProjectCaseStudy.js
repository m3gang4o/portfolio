import { useLayoutEffect, useRef, useState } from 'react';
import Slider from 'react-slick';
import GalleryImages from './GalleryImages';
import { SkillsFact, SkillText } from './SkillText';
import 'slick-carousel/slick/slick.css';
import './ProjectCaseStudy.css';

const slideCount = 16;

function Presentation() {
  const slider = useRef(null);
  const [index, setIndex] = useState(0);
  return (
    <div className="case-deck" role="region" aria-label="Winning presentation">
      <Slider ref={slider} arrows={false} infinite={false} waitForAnimate={false}
        speed={window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220}
        lazyLoad="ondemand" beforeChange={(_, next) => setIndex(next)}>
        {Array.from({ length: slideCount }, (_, i) => (
          <div key={i}><img width="1024" height="576" src={`/media/slide${i + 1}.jpg`} alt={`Winning Engagement, slide ${i + 1}`} /></div>
        ))}
      </Slider>
      <div className="case-deck-controls">
        <button type="button" aria-label="Previous slide" disabled={index === 0} onClick={() => slider.current.slickPrev()}>←</button>
        <select aria-label="Choose presentation slide" value={index} onChange={event => slider.current.slickGoTo(Number(event.target.value), true)}>
          {Array.from({ length: slideCount }, (_, i) => <option key={i} value={i}>Slide {i + 1} of {slideCount}</option>)}
        </select>
        <button type="button" aria-label="Next slide" disabled={index === slideCount - 1} onClick={() => slider.current.slickNext()}>→</button>
      </div>
    </div>
  );
}

function ProjectCover({ project }) {
  if (project.pdf) return <Presentation />;
  if (project.screens && project.video) {
    return (
      <div className="case-phone-demo">
        <video controls playsInline muted loop autoPlay={!window.matchMedia('(prefers-reduced-motion: reduce)').matches}
          src={project.video} poster="/media/projects/elan-prototype.jpg" aria-label="ELAN shopping prototype walkthrough" />
      </div>
    );
  }
  return (
    <a href={project.image} target="_blank" rel="noreferrer" className="case-cover-link" aria-label={`Open the full-size ${project.name} website mockup`}>
      <img src={project.image} alt={`${project.name} redesigned website on a laptop`} width="1000" height="666" />
    </a>
  );
}

function Gallery({ title, images, layout }) {
  return (
    <section className="case-section">
      <h2>{title}</h2>
      <div className={`case-gallery case-gallery--${layout}`}>
        <GalleryImages images={images} />
      </div>
    </section>
  );
}

function Walkthrough({ clips }) {
  const [active, setActive] = useState(0);
  const clip = clips[active];
  return (
    <section className="case-section">
      <h2>Website walkthrough</h2>
      <div className="case-clip-picker" role="group" aria-label="Choose a page recording">
        {clips.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>{label}</button>
        ))}
      </div>
      <figure className="case-film">
        <video key={clip.src} src={clip.src} poster={clip.poster} aria-label={clip.label + ' walkthrough'}
          autoPlay loop muted playsInline disablePictureInPicture />
        <figcaption>{clip.caption}</figcaption>
      </figure>
    </section>
  );
}

export default function ProjectCaseStudy({ project, onDismiss }) {
  const dialog = useRef(null);
  const title = useRef(null);
  const [primaryLink, ...moreLinks] = project.links;
  useLayoutEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.showModal();
    title.current.focus({ preventScroll: true });
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  function dismissBackdrop(event) {
    if (event.target !== dialog.current) return;
    const rect = dialog.current.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onDismiss();
  }

  return (
    <dialog ref={dialog} className="project-study" data-project={project.id} aria-labelledby="case-title"
      onClick={dismissBackdrop} onCancel={event => { event.preventDefault(); onDismiss(); }}>
      <nav className="case-toolbar" aria-label="Project navigation">
        <button type="button" onClick={onDismiss}><span aria-hidden="true">←</span> Projects</button>
        <a href={primaryLink.href} target="_blank" rel="noreferrer">{primaryLink.label} <span aria-hidden="true">↗</span></a>
      </nav>
      <article className="case-article">
        <header className="case-intro">
          <div className="case-intro-text">
            <p className="case-category">{project.sector} · {project.year}</p>
            <h1 id="case-title" ref={title} tabIndex={-1}>{project.name}</h1>
            <p className="case-lead">{project.lead}</p>
            <dl className="case-facts">
              <div><dt>My role</dt><dd>{project.role}</dd></div>
              <div><dt>{project.duration ? 'Timeline' : 'Project type'}</dt><dd>{project.duration || project.type}</dd></div>
              <SkillsFact skills={project.skillSummary} />
            </dl>
          </div>
          <div className="case-cover"><ProjectCover project={project} /></div>
        </header>

        <section className="case-section case-story">
          <h2>{project.chapter}</h2>
          <div>{project.story.map(paragraph => <p key={paragraph}><SkillText>{paragraph}</SkillText></p>)}</div>
        </section>

        {project.processImages && <Gallery title="Design process" images={project.processImages} layout="process" />}
        {project.walkthroughs && <Walkthrough clips={project.walkthroughs} />}
        {project.screens && <Gallery title={project.video ? 'Shopping flow' : 'Website pages'} images={project.screens} layout={project.video ? 'mobile' : 'web'} />}
        {project.pdf && (
          <section className="case-section">
            <h2>Final presentation</h2>
            <figure className="case-film"><video controls playsInline preload="metadata" poster="/media/slide1.jpg" src={project.video} aria-label="Bucks Hackathon final presentation" /></figure>
          </section>
        )}

        <section className="case-section case-details">
          <h2>Details &amp; credits</h2>
          <dl className="case-facts">
            <div><dt>Client</dt><dd>{project.client}</dd></div>
            {Object.entries(project.credits).map(([role, names]) => <div key={role}><dt>{role}</dt><dd>{names}</dd></div>)}
            {moreLinks.length > 0 && <div><dt>Related links</dt><dd className="case-resources">{moreLinks.map(({ href, label }) =>
              <a key={href} href={href} target="_blank" rel="noreferrer">{label} <span aria-hidden="true">↗</span></a>
            )}</dd></div>}
          </dl>
        </section>
      </article>
    </dialog>
  );
}
