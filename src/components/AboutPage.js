import React, { useState, useEffect } from 'react';
import LifeLately from './LifeLately';
import AboutDoodles from './aboutDoodles/AboutDoodles';
import './AboutPage.css';

const aboutPoster = '/media/about-09405-trim-poster.jpg';
const motionPreference = () => window.matchMedia('(prefers-reduced-motion: reduce)');

const AboutPage = () => {
  const [reducedMotion, setReducedMotion] = useState(() => motionPreference().matches);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const preference = motionPreference();
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  return (
    <main className="about-page-container">
      <header id="about-photo" className="about-hero">
        {reducedMotion || videoFailed ? (
          <img className="about-hero-media" src={aboutPoster} alt="" />
        ) : (
          <video className="about-hero-media" src="/videos/about-09405-trim.mp4" poster={aboutPoster}
            autoPlay muted loop playsInline aria-hidden="true" onError={() => setVideoFailed(true)} />
        )}
        <h1 className="about-title">"ABOUT"</h1>
      </header>
      <div className="about-content">
        <section className="about-section philosophy-section">
          <AboutDoodles section="story" reducedMotion={reducedMotion} />
          <h2 className="about-section-title">MY STORY</h2>
          <p>
            Hey, I’m Megan!
          </p>
          <p>
            I have a habit of turning things I find interesting into little projects. A website I stumble across, an animation I see, or an idea from a random conversation can quickly turn into a few hours of experimenting on my laptop.
          </p>
          <p>
            I study computer science and data science, but somewhere along the way, I fell in love with the creative side of technology, too. Since then, I’ve explored everything from design and software engineering to product management, and I’ve enjoyed getting to see how differently people approach the same problem.
          </p>
          <p>
            I’m happiest when I’m making something, learning something new, or working alongside people who are equally excited about an idea.
          </p>
          <p>
            This little corner of the internet is a collection of those things — and whatever I get curious about next.
          </p>
        </section>

        <LifeLately reducedMotion={reducedMotion} />

        <section className="about-section contact-prompt">
          <AboutDoodles section="contact" reducedMotion={reducedMotion} />
          <h2 className="about-section-title">LET'S CONNECT</h2>
          <p>
            I'm always happy to connect, collaborate, or just chat. Feel free to reach out, connect with me on <a href="https://www.linkedin.com/in/meganngao/" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 'bold', textDecoration: 'underline' }}>LinkedIn</a>, or check out my <a href="/media/MeganGao_CV.pdf" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 'bold', textDecoration: 'underline' }}>resume</a>.
          </p>
        </section>
      </div>
    </main>
  );
};

export default AboutPage;
