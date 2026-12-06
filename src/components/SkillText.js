import { useState } from 'react';
import {
  SiAdobe, SiAdobexd, SiClaude, SiCss3, SiFigma, SiGithub, SiHandlebarsdotjs,
  SiFramer, SiGoogleanalytics, SiHtml5, SiJavascript, SiLighthouse, SiReact, SiSketch, SiSubversion, SiTypescript,
} from 'react-icons/si';
import {
  LuChartColumn, LuClipboardList, LuCompass, LuComponent, LuFlaskConical, LuLayers,
  LuMap, LuMonitorSmartphone, LuMousePointerClick, LuNetwork, LuPresentation,
  LuSearch, LuShieldCheck, LuSwatchBook, LuUsersRound,
} from 'react-icons/lu';
import './SkillText.css';

const icons = {
  'Git': SiGithub,
  'GitHub Pages': SiGithub,
  'SVN': SiSubversion,
  'Claude Code': SiClaude,
  'Claude Compliance API': SiClaude,
  'TypeScript': SiTypescript,
  'React': SiReact,
  'Handlebars': SiHandlebarsdotjs,
  'Sketch': SiSketch,
  'product discovery': LuCompass,
  'competitive research': LuSearch,
  'AI identity governance': LuShieldCheck,
  'use cases': LuClipboardList,
  'Figma': SiFigma,
  'Framer': SiFramer,
  'Google Analytics': SiGoogleanalytics,
  'Lighthouse': SiLighthouse,
  'user testing': LuUsersRound,
  'Adobe Experience Manager': SiAdobe,
  'HTML': SiHtml5,
  'CSS': SiCss3,
  'JavaScript': SiJavascript,
  'A/B testing': LuFlaskConical,
  'RFM segmentation': LuChartColumn,
  'Markov chain model': LuNetwork,
  'Markov chain modeling': LuNetwork,
  'data storytelling': LuPresentation,
  'responsive design': LuMonitorSmartphone,
  'Adobe XD': SiAdobexd,
  'CMS': LuLayers,
  'reusable components': LuComponent,
  'interaction design': LuMousePointerClick,
  'information architecture': LuMap,
  'style guide': LuSwatchBook,
};

function SkillMention({ label, Icon }) {
  const [visible, setVisible] = useState(false);
  return (
    <button type="button" className="skill-mention" aria-expanded={visible}
      onPointerEnter={event => { if (event.pointerType !== 'touch') setVisible(true); }}
      onPointerLeave={event => {
        if (event.pointerType !== 'touch' && !event.currentTarget.matches(':focus-visible')) setVisible(false);
      }}
      onFocus={() => setVisible(true)} onBlur={() => setVisible(false)}
      onClick={event => { event.currentTarget.focus({ preventScroll: true }); setVisible(true); }}
      onKeyDown={event => {
        if (event.key === 'Escape' && visible) {
          event.preventDefault();
          event.stopPropagation();
          setVisible(false);
        }
      }}>
      {label}
      {visible && <span className="skill-symbol" aria-hidden="true"><Icon /></span>}
    </button>
  );
}

// Only explicitly marked mentions describe skills used on this particular project.
export function SkillText({ children }) {
  return children.split(/(\[[^\]\n]+\])/).map((part, index) => {
    if (!part.startsWith('[')) return part;
    const label = part.slice(1, -1);
    const Icon = icons[label];
    return Icon ? <SkillMention key={index} label={label} Icon={Icon} /> : label;
  });
}

export function SkillsFact({ skills }) {
  return (
    <div className="case-skills">
      <dt>Skills</dt>
      <dd><SkillText>{skills}</SkillText></dd>
    </div>
  );
}
