import React, { useRef } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { canAnimateExperience, isPlainClick } from './ExperienceRoutes';

export default function ExperienceItem({ experience }) {
  const previewRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const path = `/experience/${experience.slug}`;

  function openCaseStudy(event) {
    if (!isPlainClick(event)) return;

    event.preventDefault();
    const root = document.documentElement;
    if (root.classList.contains('opening-experience')) return;

    const row = event.currentTarget;
    const preview = previewRef.current;
    const hasPreview = event.detail > 0 && preview.dataset.following &&
      getComputedStyle(preview).visibility === 'visible' && preview.offsetWidth > 0;
    const rowTop = row.getBoundingClientRect().top;
    const rect = hasPreview && preview.getBoundingClientRect();
    const experienceOrigin = {
      listKey: location.key,
      rowId: row.id,
      rowTop,
      preview: rect ? { x: rect.left, offsetY: rect.top - rowTop } : null,
    };
    const open = () => navigate(path, { state: { experienceOrigin } });
    if (!canAnimateExperience()) {
      open();
      return;
    }
    row.dataset.opening = hasPreview ? 'preview' : 'row';
    root.classList.add('opening-experience');

    // Commit the route and its scroll-to-top before the browser captures the new page.
    const transition = document.startViewTransition(() => flushSync(open));
    transition.finished.finally(() => {
      root.classList.remove('opening-experience');
      delete row.dataset.opening;
    });
  }

  function positionPreview({ clientX, clientY, pointerType }) {
    const preview = previewRef.current;
    if (pointerType === 'touch' || !preview.offsetWidth) return;

    const gap = 22;
    const margin = 12;
    const viewport = document.documentElement;
    const width = preview.offsetWidth;
    const height = preview.offsetHeight;
    const fitsRight = clientX + gap + width <= viewport.clientWidth - margin;
    const x = fitsRight ? clientX + gap : Math.max(margin, clientX - gap - width);
    const y = Math.max(margin, Math.min(clientY - height / 2, viewport.clientHeight - height - margin));
    preview.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    preview.dataset.following = 'true';
  }

  return (
    <Link id={`experience-${experience.slug}`} className="experience-item" to={path} onClick={openCaseStudy}
      onPointerEnter={positionPreview} onPointerMove={positionPreview}
      onPointerLeave={() => { delete previewRef.current.dataset.following; }}
      style={{ '--experience-cursor': `url("${experience.cursor}")` }}
      aria-label={`View case study: ${experience.title} at ${experience.company}`}>
      <div className="experience-summary">
        <h3 className="experience-title">{experience.title} <span aria-hidden="true">→</span></h3>
        <div className="experience-company">{experience.company}</div>
        <div className="experience-date">{experience.location} · {experience.date}</div>
        <p className="experience-description">{experience.description}</p>
      </div>
      <img ref={previewRef} className="experience-preview" src={`/media/experience/${experience.slug}-list-preview.webp`}
        alt="" width="850" height="510" loading="lazy" />
    </Link>
  );
}
