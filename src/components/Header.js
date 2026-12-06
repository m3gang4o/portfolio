import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ClickSoundButton } from './ClickFeedback';

const Header = ({ isMenuOpen, toggleMenu, photoId }) => {
  const [currentTime, setCurrentTime] = useState('');
  const [overPhoto, setOverPhoto] = useState(true);
  const headerRef = useRef(null);

  useLayoutEffect(() => {
    if (!photoId) return;
    const photo = document.getElementById(photoId);
    const header = headerRef.current;
    let observer;

    // Watch where the photo passes the lower edge of the fixed navigation.
    const observePhoto = () => {
      observer?.disconnect();
      const edge = Math.ceil(header.getBoundingClientRect().bottom);
      setOverPhoto(photo.getBoundingClientRect().bottom >= edge);
      observer = new IntersectionObserver(([entry]) => setOverPhoto(entry.isIntersecting), {
        rootMargin: `-${edge}px 0px 0px`
      });
      observer.observe(photo);
    };

    observePhoto();
    const sizes = new ResizeObserver(observePhoto);
    sizes.observe(header);
    return () => {
      sizes.disconnect();
      observer.disconnect();
    };
  }, [photoId]);

  const headerTheme = photoId ? ` about-header${overPhoto && !isMenuOpen ? ' over-photo' : ''}` : '';

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const menuButtonStyle = {
    background: 'none',
    border: 'none',
    color: 'inherit',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '5px 10px',
    opacity: 1,
    display: 'block'
  };

  return (
    <>
      <div className={`terminal-status-bar${headerTheme}`}>
        <div className="status-item">MEGAN OS</div>
        <div className="status-item">{currentTime}</div>
        <div className="status-actions">
          <ClickSoundButton />
          <div className="status-item">SYSTEM: ONLINE</div>
        </div>
      </div>

      <header ref={headerRef} className={`header${headerTheme}`}>
        <div className="logo">
          <Link to="/" className="logo-link">MEGAN GAO<span className="terminal-cursor">_</span></Link>
        </div>
        <button 
          style={menuButtonStyle}
          onClick={toggleMenu}
          className="menu-button"
        >
          {isMenuOpen ? 'X' : '≡'}
        </button>
      </header>

      <div className={`menu ${isMenuOpen ? 'open' : ''}`}>
        <Link to="/" className="menu-item terminal-style" onClick={isMenuOpen ? toggleMenu : undefined}>$ cd /HOME</Link>
        <Link to="/feed" className="menu-item terminal-style" onClick={isMenuOpen ? toggleMenu : undefined}>$ open FEED.app</Link>
        <Link to="/about" className="menu-item terminal-style" onClick={isMenuOpen ? toggleMenu : undefined}>$ WHOAMI</Link>
      </div>
    </>
  );
};

export default Header;
