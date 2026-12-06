import React from 'react';
import { NavLink } from 'react-router-dom';
import './Footer.css';
import { ResidentLedge } from './resident/Resident';

function startAtTop(event) {
  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    document.getElementById('site-top')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

export default function Footer({ compact = false }) {
  const credit = '© ' + new Date().getFullYear() + ' MEGAN INSPIRED × ARCHITECTURE OS';
  if (compact) return <footer className="footer">{credit}</footer>;

  return (
    <footer className="signature-footer" id="footer">
      <div className="signature-footer-inner">
        <div className="signature-footer-main">
          <ResidentLedge place="footer" coffee />
          <img className="footer-signature" src="/media/megan-gao-signature.png"
            alt="Megan Gao" width="2172" height="724" loading="lazy" />
          <nav className="footer-navigation" aria-label="Footer">
            <NavLink to="/" end onClick={startAtTop}>Home</NavLink>
            <NavLink to="/feed" onClick={startAtTop}>Feed</NavLink>
            <NavLink to="/about" onClick={startAtTop}>About</NavLink>
          </nav>
        </div>
        <div className="signature-footer-base">
          <small>{credit}</small>
          <a href="#site-top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
