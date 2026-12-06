import React, { useCallback, useLayoutEffect, useState } from 'react';
import { BrowserRouter as Router, Route, useLocation } from 'react-router-dom';
import './App.css';
import FirstVisitBoot from './components/FirstVisitBoot';
import Header from './components/Header';
import ClickFeedback from './components/ClickFeedback';
import { ResidentProvider } from './components/resident/Resident';
import Footer from './components/Footer';
import MainContent from './components/MainContent';
import Feed from './components/Feed';
import AboutPage from './components/AboutPage';
import ExperiencePage from './components/ExperiencePage';
import ExperienceRoutes from './components/ExperienceRoutes';
import experiences from './data/experiences.json';
import useBodyScrollLock from './utils/useBodyScrollLock';

const resizeObserverErrorHandler = (e) => {
  if (e.message === 'ResizeObserver loop completed with undelivered notifications.') {
    return;
  }
  console.error(e);
};

window.addEventListener('error', resizeObserverErrorHandler);

function Portfolio({ firstVisit }) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [booting, setBooting] = useState(firstVisit);
  const finishBoot = useCallback(() => setBooting(false), []);

  useLayoutEffect(() => {
    setIsMenuOpen(false);
  }, [location]);
  useBodyScrollLock(isMenuOpen);
  const toggleMenu = () => setIsMenuOpen(open => !open);

  return (
    <ClickFeedback active={!booting}>
      <ResidentProvider active={!booting}>
        <div id="site-top" tabIndex={-1} inert={booting ? '' : undefined}>
          <ExperienceRoutes>
            <Route path="/feed" element={<Feed />} />
            <Route path="/about" element={
              <div className={`app ${isMenuOpen ? 'menu-open' : ''}`}>
                <Header isMenuOpen={isMenuOpen} toggleMenu={toggleMenu} photoId="about-photo" />
                <AboutPage />
                <Footer />
              </div>
            } />
            {experiences.map(experience => (
              <Route key={experience.slug} path={`/experience/${experience.slug}`} element={
                <div className={`app ${isMenuOpen ? 'menu-open' : ''}`}>
                  <Header isMenuOpen={isMenuOpen} toggleMenu={toggleMenu} />
                  <ExperiencePage experience={experience} />
                  <Footer />
                </div>
              } />
            ))}
            <Route path="/*" element={
              <div className={`app ${isMenuOpen ? 'menu-open' : ''}`}>
                <Header isMenuOpen={isMenuOpen} toggleMenu={toggleMenu} />
                <MainContent showMenu={isMenuOpen} />
                <Footer compact={booting} />
              </div>
            } />
          </ExperienceRoutes>
        </div>
        {booting && <FirstVisitBoot onComplete={finishBoot} />}
      </ResidentProvider>
    </ClickFeedback>
  );
}

export default function App({ firstVisit }) {
  return <Router><Portfolio firstVisit={firstVisit} /></Router>;
}
