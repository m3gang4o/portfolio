import React, { useContext, useState, useEffect, useLayoutEffect, useRef } from 'react';
import PaintingLanding from './PaintingLanding';
import experiences from '../data/experiences.json';
import ExperienceItem from './ExperienceItem';
import { ExperienceReturnContext, restoreExperience } from './ExperienceRoutes';
import './PopupStyles.css';
import { useLocation } from 'react-router-dom';
import ProjectCaseStudy from './ProjectCaseStudy';
import projects from '../data/projects.json';
import { setInternalNavigation } from '../utils/cookies';

const MainContent = ({ showMenu }) => {
 const [activeTab, setActiveTab] = useState('experience');
 const experienceTab = useRef(null);
 const { hash } = useLocation();
 const returning = useContext(ExperienceReturnContext);
 useLayoutEffect(() => {
   if (returning) {
     if (returning.animated) {
       restoreExperience(returning);
     } else {
       // A history traversal can focus the URL's fragment after popstate finishes.
       const frame = requestAnimationFrame(() => restoreExperience(returning));
       return () => cancelAnimationFrame(frame);
     }
   } else if (hash === '#experience') {
     setActiveTab('experience');
     experienceTab.current.focus({ preventScroll: true });
     experienceTab.current.scrollIntoView({ block: 'start' });
   } else if (hash === '#projects') {
     document.getElementById('projects')?.scrollIntoView({ block: 'start' });
   }
 }, [hash, returning]);
 const [activeProject, setActiveProject] = useState(null);
 const projectRefs = useRef([]);
 // Skills data organized by category
 const skillsCategories = [
   {
     title: "LANGUAGES & TOOLS",
     skills: ["HTML", "CSS", "JavaScript", "TypeScript", "Python", "Java", "C", "Swift", "Node.js", "React", "Next.js", "Vite", "SQL", "Docker", "Git", "Adobe Experience Manager"]
   },
   {
     title: "DESIGN & PROTOTYPING",
     skills: ["Figma", "Framer", "Adobe Creative Suite", "Sketch", "Lottie"]
   },
   {
     title: "DATA ANALYSIS",
     skills: ["Excel", "Data visualization", "A/B testing", "Markov chain modeling", "RFM segmentation"]
   }
 ];


 useEffect(() => {
   const observerOptions = {
     root: null,
     rootMargin: '0px',
     threshold: 0.1
   };


   const handleIntersect = (entries, observer) => {
     entries.forEach(entry => {
       if (entry.isIntersecting) {
         entry.target.classList.add('in-view');
       }
     });
   };


   const observer = new IntersectionObserver(handleIntersect, observerOptions);
  
   projectRefs.current.forEach(ref => {
     if (ref) observer.observe(ref);
   });


   return () => observer.disconnect();
 }, [showMenu]); 


 useEffect(() => {
   setInternalNavigation();
 }, []);
 if (showMenu) {
   return null;
 }


 return (
   <main className="main-content portfolio-home fade-in">
         <PaintingLanding />

         <section className="manifesto-section" id="home-about" aria-labelledby="home-about-title">
           <div className="container">
             <h2 className="manifesto-title" id="home-about-title">"ABOUT"</h2>
             <div className="manifesto-layout">
               <p className="manifesto-greeting">Hi, I’m <span>Megan Gao!</span></p>
               <div className="manifesto-text">
                 <p>I’m a computer science and data science student at UNC-Chapel Hill who loves building things, exploring ideas, and finding creative ways to solve problems. My interests span software engineering, design, and product, and I’ve been fortunate enough to explore these spaces through my experiences at Apple, IBM, and SAS.</p>
                 <p>Here’s a little glimpse into what I do, what I love, and everything in between. Thanks for stopping by!</p>
               </div>
             </div>
           </div>
         </section>
        
         <section className="content-section tabs-section">
           <div className="container">
             <div className="tabs-header">
               <button
                 id="experience" ref={experienceTab}
                 className={`tab-button ${activeTab === 'experience' ? 'active' : ''}`}
                 onClick={() => setActiveTab('experience')}
               >
                 EXPERIENCE
               </button>
               <button
                 className={`tab-button ${activeTab === 'skills' ? 'active' : ''}`}
                 onClick={() => setActiveTab('skills')}
               >
                 SKILLS
               </button>
               <button
                 className={`tab-button ${activeTab === 'resume' ? 'active' : ''}`}
                 onClick={() => setActiveTab('resume')}
               >
                 RESUME
               </button>
             </div>
            
             <div className={`tab-content ${activeTab === 'experience' ? 'active' : ''}`}>
               {experiences.map(exp => (
                 <ExperienceItem key={exp.company} experience={exp} />
               ))}
             </div>
            
             <div className={`tab-content ${activeTab === 'skills' ? 'active' : ''}`}>
               <div className="skills-section">
                 {skillsCategories.map((category, index) => (
                   <div key={index} className="skills-category">
                     <div className="skills-category-title">{category.title}</div>
                     <div className="skills-list">
                       {category.skills.map((skill, idx) => (
                         <span key={idx} className="skill-item">{skill}</span>
                       ))}
                     </div>
                   </div>
                 ))}
               </div>
             </div>
            
             <div className={`tab-content ${activeTab === 'resume' ? 'active' : ''}`}>
               <p className="experience-description">
                 For a detailed look at my professional journey, please view my resume <a href="/media/MeganGao_CV.pdf" target="_blank" rel="noopener noreferrer" className="resume-link" style={{ fontWeight: 'bold', textDecoration: 'underline' }}>here</a>.
               </p>
             </div>
           </div>
         </section>
        
         <section id="projects" className="content-section projects-section" aria-labelledby="projects-heading">
           <h2 id="projects-heading" className="section-title">"Projects"</h2>
           <div className="projects-container">
             {projects.map((project, index) => (
               <article key={project.id} className="project-item scroll-reveal" ref={el => { projectRefs.current[index] = el; }}>
                 <div className="project-image-container">
                   <img src={project.thumbnail} alt="" className="project-image" />
                 </div>
                 <div className="project-info">
                   <div className="project-caption-clip">
                     <div className="project-caption">
                       <div className="project-caption-copy">
                         <div className="project-year">{project.year}</div>
                         <h3 className="project-title">{project.title}<span className="project-title-arrow" aria-hidden="true">&nbsp;→</span></h3>
                         <p className="project-description">{project.description}</p>
                       </div>
                       <span className="view-project" aria-hidden="true">View project <span>→</span></span>
                     </div>
                   </div>
                 </div>
                 <button type="button" className="project-open" aria-haspopup="dialog" aria-label={`View project: ${project.title}`}
                   onClick={event => { event.currentTarget.focus({ preventScroll: true }); setActiveProject(project); }} />
               </article>
             ))}
           </div>
           {activeProject && <ProjectCaseStudy project={activeProject} onDismiss={() => setActiveProject(null)} />}
         </section>

         {/* Contact Section */}
         <section className="content-section contact-section">
           <h2 className="section-title">"CONTACT"</h2>
           <div className="contact-container">
             <div className="contact-info">
               <div className="contact-method">
                 <div className="contact-label">EMAIL</div>
                 <div className="contact-value">m3gang4o@gmail.com</div>
               </div>
               
               <div className="contact-method">
                 <div className="contact-label">INSTAGRAM</div>
                 <div className="contact-value">
                   <a href="https://www.instagram.com/meganngao/" target="_blank" rel="noopener noreferrer" className="social-link">
                     @meganngao
                   </a>
                 </div>
               </div>
               <div className="contact-method">
                 <div className="contact-label">LINKEDIN</div>
                 <div className="contact-value">
                   <a href="https://www.linkedin.com/in/meganngao/" target="_blank" rel="noopener noreferrer" className="social-link">
                     meganngao
                   </a>
                 </div>
               </div>
             </div>
           </div>
         </section>
   </main>
 );
};


export default MainContent;
