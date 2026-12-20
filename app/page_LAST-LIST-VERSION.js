'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import SectionTracker from './components/SectionTracker';
import MouseGradient from './components/MouseGradient';
import AnimatedText from './components/AnimatedText';
import ThrowableImages from './components/ThrowableImages';
import LogoCard from './components/LogoCard';
//import HorizontalScroller from './components/Horizontal'
import { useMemo } from 'react';
import LocomotiveScroll from 'locomotive-scroll';
import { gsap } from 'gsap';
import { createPortal } from 'react-dom';
import { useModal } from './components/ModalContext';
import PrivacyContent from './components/PrivacyContent';
import styles from './css/page.module.css';
import ProfileCarousel from './components/ProfileCarousel';
   import PlaygroundContent from './components/PlaygroundContent';
   import ReactContent from './components/ReactContent';
   import MotionContent from './components/MotionContent';
  {/*
// Dynamically import the component with SSR disabled
const BelowFooterWorld = dynamic(
  () => import('./components/BelowFooterWorld'),
  { ssr: false }
);
*/}
const MuxPlayer = dynamic(
  () => import('@mux/mux-player').then(() => {
    return function MuxPlayerWrapper(props) {
      return <mux-player {...props} />;
    };
  }),
  { ssr: false }
);

const checkIfIOS = () => {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
};

function useViewportWidth() {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    // Set initial width
    setWidth(window.innerWidth);
    
    // Update width on resize
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return width;
}


import ProjectCard from './components/ProjectCard';
import VideoProjectCard from './components/VideoProjectCard';
import ContactForm from './components/ContactForm';
import Core from './components/Core';
// Wrapper component to handle Playground and iOS interaction
const Logo3DWrapper = dynamic(
  () => import('./components/Logo3DWrapperB').then(mod => mod.default),
  { 
    ssr: false,
    loading: () => <div style={{ width: '100vw', height: '350px' }} />
  }
);


function CopyrightYear() {
  const [year] = useState(new Date().getFullYear());
  return <>{year}</>;
}

export default function Home() {
  const { openModal, closeModal } = useModal();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showHamburger, setShowHamburger] = useState(true);
  const [showDesktopNav, setShowDesktopNav] = useState(false);

console.log('[Home] render');
useEffect(() => {
  const t = setTimeout(() => setShowDesktopNav(true), 2500); // 2.5s delay
  return () => clearTimeout(t);
}, []);

  // Toggle menu-open class on body when menu state changes
  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    // Cleanup function to remove the class when component unmounts
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [isMenuOpen]);


  const [activeSection, setActiveSection] = useState('welcome-heading');
  const isProgrammaticScroll = useRef(false);
  const scrollTimeout = useRef(null);
  const viewportWidth = useViewportWidth();
  const navMenuRef = useRef(null);



  const isMobile = viewportWidth < 768;

  useEffect(() => {
  console.log('isMenuOpen state changed to:', isMenuOpen);
}, [isMenuOpen]);


  // Setup section detection using IntersectionObserver
 {/*   useEffect(() => {
    const handleScroll = () => {
      if (typeof window === 'undefined') return;
      
      // Get the navigation menu element
      const navMenu = document.querySelector(`.${styles.navLinks}`);
      if (!navMenu) return;
      
      // Get the position of the navigation menu
      const navRect = navMenu.getBoundingClientRect();
      // Show hamburger when nav menu is scrolled out of view (top < 0)
      setShowHamburger(navRect.bottom < 0);
    }; 
    const handleScrollEnd = () => {
      isProgrammaticScroll.current = false;
    };
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('scrollend', handleScrollEnd);
    // Initial check
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scrollend', handleScrollEnd);
    };
  }, []);
*/} 
const MODAL_SECTIONS = {
  playground: () => <PlaygroundContent />,
  react:      () => <ReactContent />,
  code:       () => <ReactContent />, 
  motion:     () => <MotionContent />,
};

const scrollToSection = (e, sectionId) => {
  e.preventDefault();

  const make = MODAL_SECTIONS[sectionId];
  if (make) {
    setActiveSection(sectionId);
    openModal(make(), `${sectionId}Modal`);
    return;                 // no scrolling, no closeModal
  }

  closeModal();             // other items: close any modal, then scroll
  setActiveSection(sectionId);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        window.scrollTo({
          top: element.offsetTop + 110,
          behavior: 'smooth'
        });
        setTimeout(() => {
          isProgrammaticScroll.current = false;
        }, 1000);
      }
    });
  });
};


  // Refs for animated headings
  const overviewHeadingRef = useRef(null)
  const aboutHeadingRef = useRef(null);
  const playgroundHeadingRef = useRef(null);
  const servicesHeadingRef = useRef(null);
  const workHeadingRef = useRef(null);
  const contactHeadingRef = useRef(null);
  const motionHeadingRef = useRef(null);
  const productHeadingRef = useRef(null);
  const bytes101TextRef = useRef(null);
 // const citylink1TextRef = useRef(null);
 // const citylink2TextRef = useRef(null);
 // const bumpiTextRef = useRef(null);
 // const airbusTextRef = useRef(null);
 // const airbus2TextRef = useRef(null);
 // const motionTextRef = useRef(null);
 // const streetlampTextRef = useRef(null);
//  const qcTextRef = useRef(null);
 // const facilityTextRef = useRef(null);
  const roadrichTextRef = useRef(null);
 // const artstationHeadingRef = useRef(null);
const scrollVelocity = useRef(0);
const animationFrameId = useRef(null);
const isNarrow = viewportWidth > 0 && viewportWidth <= 1650;
const [mounted, setMounted] = useState(false);
useEffect(() => setMounted(true), []);

  // Map section IDs to their refs
  const sectionRefs = useMemo(() => ({
    'about': aboutHeadingRef,
    'overview': overviewHeadingRef,
    'react': workHeadingRef,
    'services': servicesHeadingRef,
    'product': productHeadingRef,
    'motion': motionHeadingRef,
    'video-plane': null,
    'Playground': playgroundHeadingRef,
    'contact': contactHeadingRef,
  }), [aboutHeadingRef, overviewHeadingRef, workHeadingRef, playgroundHeadingRef, servicesHeadingRef, contactHeadingRef, motionHeadingRef, productHeadingRef]);
  
  // Trigger animation when section changes
  const isIOS = checkIfIOS();
const scrollRef = useRef(null);
useEffect(() => {
  console.log('Active section changed to:', activeSection);
  console.log('Section refs:', sectionRefs);
  // Initialize LocomotiveScroll if it doesn't exist
  if (!scrollRef.current) {
    scrollRef.current = new LocomotiveScroll({
      lenisOptions: {
        wrapper: window,
        content: document.documentElement,
        lerp: isIOS ? 0.07 : 0.1,
        duration: isIOS ? 1.0 : 1.2,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        smoothTouch: false,
        wheelMultiplier: isIOS ? 0.8 : 1,
        touchMultiplier: isIOS ? 1.5 : 2,
        normalizeWheel: true,
        wrapper: (element) => {
          // Check for modal overlay visibility
          const modalOverlay = document.querySelector(`.${styles.modalOverlay}`);
          if (modalOverlay && window.getComputedStyle(modalOverlay).display === 'flex') {
            return null; // Return null when modal is open
          }
          return window; // Default to window when no modal is open
        },
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -15 * t)),
      },
    });
  }
  // Trigger animation if section ref is available
  if (activeSection && sectionRefs[activeSection]?.current) {
    console.log('Calling animate() on section ref:', activeSection, sectionRefs[activeSection].current);
    try {
      sectionRefs[activeSection].current.animate();
    } catch (error) {
      console.error('Error calling animate():', error);
    }
  } else {
    console.log('No animation triggered - section ref not found or not ready:', activeSection);
  }
  // Cleanup function
  return () => {
    if (scrollRef.current) {
      scrollRef.current.destroy();
      scrollRef.current = null;
    }
  };
}, [activeSection, sectionRefs, isIOS]);

// Add these refs before the useEffect (inside the Home component)

useEffect(() => {
  const handleWheel = (e) => {
    const modalContent = document.querySelector(`.${styles.modalOverlay} .${styles.scrollableContent}`);
    if (modalContent && modalContent.offsetParent !== null) {
      const isOverModal = modalContent.contains(e.target) || e.target === modalContent;
        if (isOverModal) {
          e.stopPropagation();
          e.preventDefault();
          
          const delta = e.deltaY || e.detail || -e.wheelDelta;
          const currentScroll = modalContent.scrollTop;
          
          // Accumulate velocity
          scrollVelocity.current += delta * 0.5;
          
          gsap.to(modalContent, {
            scrollTop: currentScroll + scrollVelocity.current * 10,
            duration: 1.2, // Reduced from 2.2 for responsiveness
            ease: "power3.out",
            overwrite: true,
            onComplete: () => {
              // Reset velocity when animation completes
              scrollVelocity.current = 0;
            }
          });
  
        return false;
      }
    }
    return true;
  };
  
  window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
  
  return () => {
    window.removeEventListener('wheel', handleWheel, { passive: false, capture: true });
  };
}, []);
             
useEffect(() => {
  console.log(`
***************************************************************
***************************************************************
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                 Webapp Analysis Active                  ***
***                                                         ***
***                 Welcome to The Console                  ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***                                                         ***
***************************************************************
***************************************************************
  `);
}, []); 

  return (
    <div className={styles.container} role="document">
      <MouseGradient />
         {mounted && createPortal(
          <>
      <header role="banner" className={styles.header}>
        <button 
          className={styles.backToTop}
          onClick={() => window.scrollTo({ top: 10, behavior: 'smooth' })}
          aria-label="Back to top"
        >
          ↑
        </button>
        <Link 
        href="/" 
        className={`${styles.logoLink} ${showHamburger ? styles.logoVisible : ''}`} 
        aria-label="Home"
        style={{
          opacity: showHamburger ? 1 : 0,
          pointerEvents: showHamburger ? 'auto' : 'none',
          transition: 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out',
          marginLeft: '50px',
          transform: 'translateY(0px)'
        }}
      >
      <Image 
        src="/images/logo2.png" 
        alt="JP Logo" 
        width={25} 
        height={10} 
        className={styles.logo}
        style={{
           marginLeft: '0px',  // Add some space between the arrow and logo
           transform: 'translateY(1px)',  // Fine-tune vertical alignment
           filter: 'invert(0)',
           display: 'block'
            }} 
            />
        </Link>
            <div className={styles.legalLinks}>
                <button 
                  className={`${styles.hamburger} ${isMenuOpen ? styles.hamburgerActive : ''} ${showHamburger ? styles.hamburgerVisible : ''}`} 
                  onClick={() => {
                    console.log('Hamburger clicked. Current isMenuOpen:', isMenuOpen);
                    setIsMenuOpen(!isMenuOpen);
                  }}
                  aria-label="Toggle menu"
                  aria-expanded={isMenuOpen}
                  style={{
                    opacity: showHamburger ? 1 : 0,
                    pointerEvents: showHamburger ? 'auto' : 'none',
                    transition: 'opacity 0.5s ease-in-out'
                  }}
                >
                <span className={styles.hamburgerBox}>
                  <span className={styles.hamburgerInner}></span>
                </span>
              </button>
            </div>
            {/* Header content would go here   |  Privacy */}
          </header>
       
        {/* Mobile Menu Overlay */}
        <div 
          className={`${styles.mobileMenuOverlay} ${isMenuOpen ? styles.mobileMenuOpen : ''}`}
          onClick={() => {
            console.log('Overlay clicked, closing menu');
            setIsMenuOpen(false);
          }}
        />
        {/* Mobile Menu */}
        <nav 
          className={`${styles.mobileMenu} ${isMenuOpen ? styles.mobileMenuActive : ''}`}
          aria-hidden={!isMenuOpen}
        >
          <ul className={styles.mobileMenuList}>
         {['Overview', 'About',  'Services', 'React', 'Playground', 'Product', 'Motion', 'Contact'].map((item) => (
              <li key={item} className={styles.mobileMenuItem}>
                <a 
                  href={`#${item.toLowerCase()}`} 
                  className={styles.mobileMenuLink}
                  onClick={async (e) => {
                      e.preventDefault();
                      setIsMenuOpen(false); // Close the menu first
                      
                      // Wait for the next tick to ensure the menu is closed
                      await new Promise(resolve => setTimeout(resolve, 0));
                      scrollToSection(e, item.toLowerCase());
                    //  const element = document.getElementById(item.toLowerCase());
                     // if (element) {
                     //   const yOffset = 50; // Match this with your scroll-margin-top or header height
                     //   const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
                     //   window.scrollTo({ top: y, behavior: 'smooth' });
                     // setIsMenuOpen(false);
                   // }
                  }}
                >
                  {item}
                </a>
              </li>
            ))}
            <li className={styles.mobileMenuItem}>
              <a 
                href="https://jopl.artstation.com/" 
                className={styles.mobileMenuLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
              >
                Artstation
              </a>
            </li>
          </ul>
        </nav>
    
      
       
          <div
            className={styles.menuContainer}
            style={
              isNarrow
                ? undefined
                : {
                  opacity: isMenuOpen || !showDesktopNav ? 0 : 1,
                  pointerEvents: isMenuOpen || !showDesktopNav ? 'none' : 'auto',
                  transition: 'opacity 0.8s ease-in-out',
                  }
            }
          >
          {/* <InteractiveMenu activeSection={activeSection} onSectionChange={setActiveSection} /> 
          {/* <InteractiveMenu activeSection={activeSection} onSectionChange={setActiveSection} /> */}
         {/* */}
                <nav className={styles.navLinks} aria-label="Main navigation" >
                                   <a 
                  href="#overview" 
                  className={`${styles.navLink} ${activeSection === 'overview' ? styles.active : ''}`}
                  onClick={(e) => scrollToSection(e, 'overview')}
                >
                  Overview
                </a>
                <a 
                  href="#about" 
                  className={`${styles.navLink} ${activeSection === 'about' ? styles.active : ''}`}
                  onClick={(e) => scrollToSection(e, 'about')}
                >
                  About
                </a>
                <a 
                  href="#services" 
                  className={`${styles.navLink} ${activeSection === 'services' ? styles.active : ''}`}
                  onClick={(e) => scrollToSection(e, 'services')}
                >
                  Services
                </a>
                <a 
                  href="#react"
                  className={`${styles.navLink} ${activeSection === 'react' ? styles.active : ''}`}
                  onClick={(e) => scrollToSection(e, 'react')}
                >
                  React
                </a>
                     <a 
                  href="#Playground" 
                  className={`${styles.navLink} ${activeSection === 'Playground' ? styles.active : ''}`}
                  onClick={(e) => scrollToSection(e, 'playground')}
                >
                  Playground
                </a>
                     <a 
                  href="#product" 
                  className={`${styles.navLink} ${activeSection === 'product' ? styles.active : ''}`}
                  onClick={(e) => scrollToSection(e, 'product')}
                >
                  Product
                </a>
                  <a 
                  href="#motion" 
                  className={`${styles.navLink} ${activeSection === 'motion' ? styles.active : ''}`}
                  onClick={(e) => scrollToSection(e, 'motion')}
                >
                  Motion
                </a>
           
                <a 
                  href="#contact" 
                  className={`${styles.navLink} ${activeSection === 'contact' ? styles.active : ''}`}
                  onClick={(e) => scrollToSection(e, 'contact')}
                >
                  Contact
                </a>
                         <a 
                  href="https://jopl.artstation.com/" 
                  className={styles.navLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Artstation
                </a>
                </nav>
            {/*     <a
                  href="/assets/CV_JanPeiro_2025_Intnl.pdf"
                  className={styles.navLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CV
                </a>  
                <a 
                  href="https://jopl.artstation.com/" 
                  className={styles.navLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Artstation
                </a>
               
             <Link href="/blog" className={styles.navLink}>
                  devBlog
                </Link>
             </nav>
             
                {/*  
                              <a
                  href="https://github.com/JOPL11/jpl3" 
                  className={styles.navLink}
                  target="_blank">
                    Git
                </a>
              
              
              <div className={styles.profileImageContainer}>
                <Image 
               src="/images/me3.jpg"
                  alt="Jan Peiro" 
                  width={200}
                  height={200}
                  className={styles.profileImage}
                  priority
                />
              </div>              </div>
              </div> */}  
               
            </div>
            </>,
            document.body
            )}
        <div className="content-wrapper">
          <main className={styles.main} role="main" id="main-content">
        <div className={styles.contentWrapper}>
         
          <div className={styles.logoSidebar} role="complementary" aria-label="Logo and Navigation">
            <div>
              <div className={styles.contentLogo}>
             
                <Suspense fallback={<div style={{ width: '350px', height: '250px' }} />}>
                  <Logo3DWrapper />
                </Suspense>
              </div>
              
            </div>
          </div>
                                 {/*     
           <div className={styles.heroContainer}>
              <Hero3D />
            </div>
            */} 
             {/*About Section Detector Here*/} 

              
           <div data-section="overview"></div>
            <section id="overview" className={`${styles.content} ${styles.scrollTarget} `} aria-labelledby="overview">
                <SectionTracker onSectionChange={setActiveSection} />
                <h2 style={{paddingTop: "118px"}}><AnimatedText ref={overviewHeadingRef}>Overview</AnimatedText></h2>
                <div style={{paddingBottom:"2rem"}}>
                  <div className={styles.divider3}></div>
                  <div style={{height: "33px"}}></div>
             <p>Developing mission-critical digital experiences for global leaders. Trusted by major brands to translate brand vision into immersive interactive, motion, and installation design.</p><br></br>
              <p>Each logo opens a closer look at a project.</p></div>
                  <LogoCard />
            </section>

          <div data-section="about"></div>
          <section id="about" className={`${styles.content} ${styles.scrollTarget}`} aria-labelledby="about">
             <SectionTracker onSectionChange={setActiveSection} />
            <h2 style={{paddingTop: "5rem"}}>
              <AnimatedText ref={aboutHeadingRef}>About</AnimatedText>
            </h2>
          
            <p>Hi! I&apos;m Jan Peiro.</p>
            <div className={styles.divider3}></div>
            <br />
            <p>A multidisciplinary designer and creative who bridges the gap between visuals and technology. I hold a diploma in Communications Design from The Blocherer School in Munich, Germany, and have spent my career transforming ideas into engaging experiences for a global clientele.</p>

            <p>Specialized in <strong>2D / 3D design, animation and interactive content.</strong></p>

            <p>My core principle is merging design, animation and code to create work that is aesthetic, functional and scalable.</p>

            <p>I started out as a junior art director and gained proficiency in motion design, 3D visualization and creative development, while also building a strong foundation in web development and interactive design. I've art directed, coded, animated and designed various international and national projects across the fashion, entertainment, automotive, broadcast and aerospace industries — spanning online, physical expo installation and motion design fields.</p>

            <p>Born in Barcelona, raised in Montreal. I've also lived in Philadelphia, Toronto, Munich and Barcelona.</p>

            <p>Global Remote | EST / CET / EET</p>

            <div style={{height: '1rem'}}></div>
         {/*
            <ProfileCarousel
<p>After 20 years paying insane taxes with nothing but a kick in the head to show for it, I recently left Germany for good due to its renazification, its outdated tech stack, its contempt for creativity and its extremely limited capacity for self-reflection. I could go on and on. A lurking phenotype-based gatekeeper caste-system posing as a liberal democracy. Widespread dark triad psychologies. Careful, Europe - Germany is a predator masquerading as an altruist. Germany is a guy who steals your wallet, drowns you in the lake and then tells everyone how he only tried to help you.</p> 
                   <p>After 20 years paying insane taxes with nothing but a kick in the head to show for it, I recently left Germany for good due to its renazification and its outdated tech stack, and a whole lot of other reasons.</p> 
              images={[
                { src: '/images/me5.jpg', alt: 'JPL' },
                { src: '/images/me4.jpg', alt: 'JPL' },
                { src: '/images/me6.jpg', alt: 'JPL' },
                { src: '/images/me9.jpg', alt: 'JPL' },
                { src: '/images/me7.jpg', alt: 'Wild hair' },
                // Add more images as needed ]}
              activeSize={250}
              dormantSize={120}
            /> */}
            <br /><p style={{color: 'white', fontSize: '0.8rem', width: "200px", marginTop: '-20px'}}></p>
            </section>


            <section id="services" aria-labelledby="services">
              <Core headingRef={servicesHeadingRef} onSectionChange={setActiveSection} />
            </section>
       
              {/* About section End */}
             
            <div data-section="work-heading"></div>
            <SectionTracker onSectionChange={setActiveSection} />  
            <section id="code" className={`${styles.content} ${styles.scrollTarget}`} aria-labelledby="code"> 
              <h2 style={{paddingTop: "5rem"}}>
              <AnimatedText ref={workHeadingRef}>React</AnimatedText>
            </h2>
               
                <div style={{height: '0.1rem', marginBottom: '3rem'}}>Web work. Design, build, ship.</div>
               <div className={styles.divider3}></div>
              <div className={styles.projectsGrid} role="grid" aria-label="Projects"> {/*  */}
    <ProjectCard 
                 onMoreClick={() => {
                  console.log('Mamdouh Law More button clicked, triggering animation');
                  roadrichTextRef.current?.animate();
                }}
                  title="Mamdouh Law"
                  image="/images/law.jpg"
                  alt="Mamdouh Law"
                  link="https://legal-mamdouh.vercel.app/en"
                  textPosition="bottom"
                  text={`
                  <br />
                  Legal Counsel in four Languages`}
                  client={{
                    name: "Mamdouh & Partners ",
                    //logo: "/images/rrlogolongwhite.svg",
                    //website: "#"
                  }}
                  logoWidth={250}
                  logoHeight={40}
                  logoStyle={{
                    height: '20px',
                    width: 'auto',   
                    maxWidth: '100%'
                  }}
                >
                  <p><strong>Target Audience:</strong> People seeking counsel</p>
                  <p><strong>Project Type:</strong> Company Webapp</p>
                  <p><strong>Role:</strong> Design & Development</p>
                  <p><strong>Tools:</strong><AnimatedText ref={bytes101TextRef} type="project"> Next.js, Typescript</AnimatedText></p>

                </ProjectCard>

                 <ProjectCard 
                 onMoreClick={() => {
                  console.log('RoadRich More button clicked, triggering animation');
                  roadrichTextRef.current?.animate();
                }}
                  title="RoadRich App"
                  image="/images/corp/rr4.jpg"
                  alt="RoadRich App"
                  link="https://roadrich.vercel.app/"
                  textPosition="bottom"
                  text={`<b>Proof of Concept Demo</b>
                  <br />
                  <br />
                  Share locations of cool Sperrmüll you encounter on the streets of Berlin. Maybe you don't want it. Maybe someone else will.`}
                  client={{
                    name: "RoadRich |",
                    logo: "/images/rrlogolongwhite.svg",
                    //website: "#"
                  }}
                  logoWidth={250}
                  logoHeight={40}
                  logoStyle={{
                    height: '20px',
                    width: 'auto',   
                    maxWidth: '100%'
                  }}
                >
                  <p><strong>Target Audience:</strong> Sperrmüll Hunters</p>
                  <p><strong>Project Type:</strong> Neighborhood clean-up App</p>
                  <p><strong>Role:</strong> Design & Development</p>
                  <p><strong>Tools:</strong><AnimatedText ref={bytes101TextRef} type="project"> Next.js, Typescript, Tailwind, Supabase, Openstreetmap</AnimatedText></p>
                  <p><strong>Features:</strong> Photo capture / compression. Geolocation. Supabase. Openstreetmap.</p>
                  <p><strong>Goal:</strong> Make something fun, easy to use and secure in compliance with GDPR.</p>
                </ProjectCard>
             {/* About section End
              <ProjectCard 
                onMoreClick={() => {
                    console.log('airbus2 More button clicked, triggering animation');
                    airbus2TextRef.current?.animate();
                  }}
                  title="Airbus Berlin Showroom Interface"
                  image="/images/corp/airbus.jpg"
                 //image="/images/JPL3Poster_AB.jpg"
                  alt="Berlin Showroom Expo piece"
                  client={{
                    name: "SMMD Team  |",
                    logo: "/images/agencies/SMMD_wide.png",
                    website: "https://www.smmd.team"
                  }}
                  logoWidth={300}
                  logoHeight={50}
                  logoStyle={{
                    height: '20px', 
                    width: 'auto', 
                    maxWidth: '100%'
                  }}
                  text={"An interactive catalogue of Airbus technology and the company&apos;s history made for visiting foreign state officials and clients. Situated at Airbus Group's company headquarters."}
                  modalContent={{
                    description: `I had never designed things for big screens. 7680 x 1080. The content had to appear dynamically according to where the user was situated along its width. The UI consisted of a touchable fullscreen main menu which revealed 4 chapters of interactive content.
                    <br />
                    <br />
                    The first chapter was a history timeline of all of aviation history and how Airbus fit into it. 
                    <br />
                    <br />
                    The second chapter was a showcase featuring the corporations humanitarian projects and capacities. 
                    <br />
                    <br />
                    The third chapter was an interactive look at the future of the aerospace company and aviation in general.
                    <br />
                    <br />
                    The fourth chapter was an interactive showcase of the wide range of aircraft, satellites and spacecraft vehicles they build, interactively outlineing their capabilities using video, images and text. 
                    <br />
                    <br /> 
                    `,
                    images: [
                      { src: "/images/airbus_berlin/table2.jpg", alt: "Project Screenshot 1" },
                      { src: "/images/airbus_berlin/table1.jpg", alt: "Project Screenshot 2" },
                      { src: "/images/airbus_berlin/table3.jpg", alt: "Project Screenshot 3" },
                      { src: "/images/airbus_berlin/table4.jpg", alt: "Project Screenshot 4" },
                      { src: "/images/airbus_berlin/table6.jpg", alt: "Project Screenshot 6" },
                      { src: "/images/airbus_berlin/table7.jpg", alt: "Project Screenshot 7" },
                      { src: "/images/airbus_berlin/table8.jpg", alt: "Project Screenshot 8" },
                      { src: "/images/airbus_berlin/table9.jpg", alt: "Project Screenshot 9" },
                      { src: "/images/airbus_berlin/table10.jpg", alt: "Project Screenshot 10" }
                    ]
                  }}>
                  <p>An interactive catalogue of Airbus technology and the company&apos;s history made for visiting foreign state officials and clients.</p>
                  <p><strong>Target Audience:</strong> Guests at Airbus Headquarters, Berlin</p>
                  <p><strong>Project Type:</strong><AnimatedText ref={airbus2TextRef} type="project"> Touchtable Interface</AnimatedText></p>
                  <p><strong>Role:</strong> Lead Designer, Lead Developer</p>
                  <p><strong>Duration:</strong> 3 months and years of updates</p>
                </ProjectCard>
              <ProjectCard 
                  onMoreClick={() => {
                    console.log('Airbus1 More button clicked, triggering animation');
                    airbusTextRef.current?.animate();
                  }}
                  title="Airbus Munich Interface"
                  image="/images/corp/airbus.jpg"
                 // image="/images/JPL3Poster_AB2.jpg"
                  alt="Ottobrunn Showroom Expo piece"
                  client={{
                    name: "SMMD Team |",
                    logo: "/images/agencies/SMMD_wide.png",
                    website: "https://www.smmd.team"
                  }}
                  logoWidth={300}
                  logoHeight={50}
                  logoStyle={{
                    height: '20px', 
                    width: 'auto',   
                    maxWidth: '100%'
                  }}
                  text={"A physically interactive catalogue of Airbus technology made for the Ottobrunn showroom. Situated at Airbus Group&apos;s Munich offices."}
                  modalContent={{
                    description: `15 Chapters 
                    <br/><br/>RFID Powered Touchscreen Interface 
                    <br/><br/>Animated interactive 3D Models & 2D UI menu system & content.
                    <br/><br/>A visitor would walk over to a wall mounted collection of plexiglass cubes which each contained a piece of Airbus tech, 
                     take one cube and place it on a recepticle, which read an RFID chip and opened a touchscreen interface on a 75" monitor explaining the
                     tech inside the cube.
                    <br/><br/>
                     Each tech was symbolized by a 3D model modeled after it, in the form of a symbolic kernel of the tech - a technocule , not a molecule -
                     and explained using text, images & video.`,
                    images: [
                      { src: "/images/airbus_ottobrunn/bgbg.jpg", alt: "Project Screenshot 1" },
                      { src: "/images/airbus_ottobrunn/posterC.jpg", alt: "Project Screenshot 2" },
                      { src: "/images/airbus_ottobrunn/airbus_14B.jpg", alt: "Project Screenshot 3" },
                      { src: "/images/airbus_ottobrunn/airbus_18B.jpg", alt: "Project Screenshot 4" },
                      { src: "/images/airbus_ottobrunn/airbus_21B.jpg", alt: "Project Screenshot 5" },
                    ]
                  }}
                >
                  <p>A physically interactive showcase of Airbus technology explained on interactive touchscreens</p>
                  <p><strong>Target Audience:</strong> Visitors at Airbus Group Ottobrunn Showroom</p>
                  <p><strong>Project Type:</strong><AnimatedText ref={airbusTextRef} type="project"> RFID Driven Interactive Experience</AnimatedText></p>
                  <p><strong>Role:</strong> Lead Designer, Lead Dev</p>
                  <p><strong>Duration:</strong> 3 months and years of updates</p>
                </ProjectCard>

              <ProjectCard 
                 onMoreClick={() => {
                  console.log('RoadRich More button clicked, triggering animation');
                  roadrichTextRef.current?.animate();
                }}
                  title="RoadRich App"
                  image="/images/corp/rr4.jpg"
                  alt="RoadRich App"
                  link="https://roadrich.vercel.app/"
                  textPosition="bottom"
                  text={`<b>Proof of Concept Demo</b>
                  <br />
                  <br />
                  Share locations of cool Sperrmüll you encounter on the streets of Berlin. Maybe you don't want it. Maybe someone else will.`}
                  client={{
                    name: "RoadRich |",
                    logo: "/images/rrlogolongwhite.svg",
                    //website: "#"
                  }}
                  logoWidth={250}
                  logoHeight={40}
                  logoStyle={{
                    height: '20px',
                    width: 'auto',   
                    maxWidth: '100%'
                  }}
                >
                  <p><strong>Target Audience:</strong> Sperrmüll Hunters</p>
                  <p><strong>Project Type:</strong> Neighborhood clean-up App</p>
                  <p><strong>Role:</strong> Design & Development</p>
                  <p><strong>Tools:</strong><AnimatedText ref={roadrichTextRef} type="project"> Next.js, Typescript, Tailwind, Supabase, Openstreetmap</AnimatedText></p>
                  <p><strong>Features:</strong> Photo capture / compression. Geolocation. Supabase. Openstreetmap.</p>
                  <p><strong>Goal:</strong> Make something fun, easy to use and secure in compliance with GDPR.</p>
                </ProjectCard>
  */}

              {/* 
                <ProjectCard
                  onMoreClick={() => {
                    console.log('citylink1 More button clicked, triggering animation');
                    citylink1TextRef.current?.animate();
                  }} 
                  title="CityLink Info Page"
                  image="/images/corp/sb4.jpg"
                  alt="CityLink Info Page"
                  link="https://sbinfo1.vercel.app"
                  text="A GDPR-compliant info page for a civics oriented app."
                
               
                  client={{
                    name: "CityLink |",
                    logo: "/images/citylinklongwhite.svg",
                    website: "https://sbinfo1.vercel.app",
                  }}
                  logoWidth={300}
                  logoHeight={50}
                  logoStyle={{
                    height: '30px',  
                    width: 'auto', 
                    maxWidth: '100%'
                  }}

                >
                  <p><strong>Target Audience:</strong> Municipal officials</p>
                  <p><strong>Project Type:</strong> Infopage about the Neighborhood Clean-up mobile App</p>
                  <p><strong>Role:</strong> Design & Development</p>
                  <p><strong>Duration:</strong> 4 days</p>
                  <p><strong>Tools:</strong><AnimatedText ref={citylink1TextRef} type="project"> Next.js, react</AnimatedText></p>
                  <p><strong>Info:</strong> The app this page describes is currently in development and visible / testable in the projectCards below.</p>
                </ProjectCard>
              
               <ProjectCard 
                 onMoreClick={() => {
                  console.log('bumpi More button clicked, triggering animation');
                  bumpiTextRef.current?.animate();
                }}
                  title="Bumpi App"
                  image="/images/corp/sb3.jpg"
                  alt="Bumpi App"
                  link="https://sb202.vercel.app"
                  textPosition="bottom"
                  text={`<b>Current Project Pre-Alpha Demo.</b>
                  <br />
                  <br />
                  A GDPR-compliant civics-oriented app designed to help keep local neighborhoods clean. Some features get enabled and disabled based on current development stage.  
                   <br /> <br />The app uses geofencing, optional geolocation, text-input, voice-to-text. Hash3 deviceID, -ip address and user-agent scrambling and other security features feeding into a near real-time municipal dashboard.`}
                  client={{
                    name: "Bumpi App |",
                    logo: "/images/bumpilongwhite.svg",
                    website: "https://sbinfo1.vercel.app"
                  }}
                  logoWidth={250}
                  logoHeight={40}
                  logoStyle={{
                    top: '15px',
                    height: '25px',
                    width: 'auto',   
                    maxWidth: '100%'
                  }}
                >
                  <p><strong>Target Audience:</strong> Municipal Citizens</p>
                  <p><strong>Project Type:</strong> Neighborhood clean-up App</p>
                  <p><strong>Role:</strong> Design & Development</p>
                  <p><strong>Tools:</strong><AnimatedText ref={bumpiTextRef} type="project"> Next.js, Supabase, Openstreetmap,</AnimatedText></p>
                  <p><strong>Features:</strong> Game Mode, Leaderboard, Score Distribution, manual or automatic Geolocation, Rate Limiting, CSRF Prevention, XSS Prevention, RLS, Optional Analytics, Optional Auth, Hashed IP Geofencing, Comprehensive Crash Guarding, i18n multilanguage support</p>
                  <p><strong>Goal:</strong> Make something fun, easy to use and secure in compliance with GDPR. At the same time making for a more streamlined and efficient process for municipal officials to manage environmental reports.</p>
                </ProjectCard>

                  <ProjectCard 
                 onMoreClick={() => {
                  console.log('citylink2 More button clicked, triggering animation');
                  citylink2TextRef.current?.animate();
                }}
                  title="Bumpi Citylink Dashboard"
                  image="/images/corp/sb2.jpg"
                  alt="Bumpi Citylink - Municipal Backend"
                  text="<b>Currently in development.</b> A dashboard that lets a municipal authority manage citizen's reports, set participant scores if game-mode is activated, set up geofencing, and view data transmitted by the Bumpi app. 
                  <br /><br />Thus enabling the city to streamline its coordination of cleaning crews and manage city-wide cleaning events with pinpoint accuracy.
                  <br /><br />Because the dashboard enables users to delete database entries, it is only available for live-testing upon demand. Individual presentations are only available upon request."
                  modalClassName="citylinkModal"
                  //link="https://glassmapperwip.vercel.app/"
                   client={{
                    name: "Bumpi |",
                    logo: "/images/citylinklongwhite.svg",
                    website: "https://sbinfo1.vercel.app"
                  }}   
                  logoWidth={350}
                  logoHeight={90}
                  logoStyle={{
                    height: '30px',
                    width: 'auto',   
                    maxWidth: '100%'
                  }}   
                  modalContent={{
                    description: "A GDPR-compliant info page for a civics oriented app. This is the back end, where the submissions from the Bumpi app are stored,evaluated, and municipal officials can manage the data, direct clean-up crews, set geofences, set user-scores and more. ",
                    images: [
                      { src: "/images/CL0.jpg", alt: "Project Screenshot 1" },
                        { src: "/images/SB_A7.jpg", alt: "Project Screenshot 6" },
                      { src: "/images/CL1.jpg", alt: "Project Screenshot 2" },
                      { src: "/images/CL2.jpg", alt: "Project Screenshot 3" },
                      { src: "/images/CL4.jpg", alt: "Project Screenshot 4" },
                      { src: "/images/CL3.jpg", alt: "Project Screenshot 5" },
                       { src: "/images/SB_A6.jpg", alt: "Project Screenshot 6" },
                    ]
                  }}
                > 
                  <p><strong>Target Audience:</strong> Municipal officials</p>
                  <p><strong>Project Type:</strong> Municipal Dashboard</p>
                  <p><strong>Role:</strong> Design & Development</p>
                  <p><strong>Tools:</strong><AnimatedText ref={citylink2TextRef} type="project"> Next.js, Supabase, Geoman-io, leaflet, Openstreetmap, REST</AnimatedText></p>
                </ProjectCard>
               
                <p>Pure next.js projects have been removed for now. If you wanna see some code projects head down to the Playground section.</p> */}
                </div>
            </section>  

            {/*   Playground Section */}
               <div data-section="Playground-heading"></div>
            <section id="playground" className={`${styles.content} ${styles.scrollTarget}`} aria-labelledby="Playground">
            
            <SectionTracker onSectionChange={setActiveSection} />
            <h2 style={{paddingTop: "5rem"}}>
              <AnimatedText ref={playgroundHeadingRef}>Playground</AnimatedText>
            </h2>
               
                <div style={{height: '0.1rem', marginBottom: '3rem'}}>Fun with in-browser interactive realtime 3D</div>
               <div className={styles.divider3}></div>
              <div className={styles.projectsGrid} role="grid" aria-label="Showcase projects">

{/*  */}
              <ProjectCard 
                deform
                  onMoreClick={() => {
                    console.log('WarRoom More button clicked, triggering animation');
                    bytes101TextRef.current?.animate();
                  }}
                  title="War Room"
                  image="/images/warroom.jpg"
                  alt="warroom"
                  link="https://warroom-silk.vercel.app"
                  text="Ask a question and history's three greatest strategists answer in their own voices, then rebut each other, and finally a fourth voice synthesizes a verdict. A Spatial AI Interface built with RAG, Blender, Next.js, and Three.js / React Three Fiber."
                  className="PlaygroundProject"
                >
                  <p>Concept Demo</p>
                  <p><strong>Project Type:</strong><br /><AnimatedText ref={bytes101TextRef} type="project"> React / AI</AnimatedText></p>
                  <p><strong>Role:</strong><br /> Concept / Animation / Development</p>
                </ProjectCard>

          <ProjectCard 
                   deform
                  onMoreClick={() => {
                    console.log('karnak More button clicked, triggering animation');
                    bytes101TextRef.current?.animate();
                  }}
                  title="Temple of Karnak Guided Tour"
                  image="/images/karnak.jpg"
                  alt="emple of Karnak"
                  link="https://temples-eta.vercel.app"
                  text="The largest temple on earth, reconstructed to spec in Blender / Three.js / React / R3F and animated with greensock & GLSL for an immersive & interactive guided tour."
                  className="PlaygroundProject"
                >
                  <p>Concept Demo</p>
                  <p><strong>Project Type:</strong><br /><AnimatedText ref={bytes101TextRef} type="project"> React</AnimatedText></p>
                  <p><strong>Role:</strong><br /> Concept / Model / Development</p>
                </ProjectCard>

          

          {!isMobile && (
                  <> 
              

              <ProjectCard 
                   deform
                  onMoreClick={() => {
                    console.log('Embryo More button clicked, triggering animation');
                    bytes101TextRef.current?.animate();
                  }}
                  title="Embryo"
                  image="/images/embryo.jpg"
                  alt="Embryo"
                  link="https://embryo-bay.vercel.app/"
                  text="Under construction. Not ready for mobile."
                  className="PlaygroundProject"
                >
                  <p>Concept Demo / Opus in Fabrica</p>
                  <p><strong>Project Type:</strong><br /><AnimatedText ref={bytes101TextRef} type="project"> React</AnimatedText></p>
                  <p><strong>Role:</strong><br /> Concept / Development / Models</p>
                </ProjectCard>
           
                   </>
                )}
        
             
              <ProjectCard 
                deform
                  onMoreClick={() => {
                    console.log('AI Ching More button clicked, triggering animation');
                    bytes101TextRef.current?.animate();
                  }}
                  title="A.I. Ching"
                  image="/images/ching.jpg"
                  alt="AI-Ching"
                  link="https://ai-ching.vercel.app"
                  text="Type in a question. Random numbers piped in from photon beam splitters at the University of Australia cast one of 64 I Ching hexagrams; AI interprets the meaning of the hexagram through the lens of your question. Spatial AI Interface"
                  className="PlaygroundProject"
                >
                  <p>Concept Demo</p>
                  <p><strong>Project Type:</strong><br /><AnimatedText ref={bytes101TextRef} type="project"> React / AI</AnimatedText></p>
                  <p><strong>Role:</strong><br /> Concept / Animation / Development</p>
                </ProjectCard>


                <ProjectCard 
                  deform
                  onMoreClick={() => {
                    console.log('Redpoint More button clicked, triggering animation');
                    bytes101TextRef.current?.animate();
                  }}
                  title="Redpoint anti-stress game"
                  image="/images/redpoint.jpg"
                  alt="redpoint game"
                  link="https://dots-flow.vercel.app/"
                  text="A zen meditation game to just sit with your thoughts on autopilot. Nothing stressy."
                  className="PlaygroundProject"
                >
                  <p>Concept Demo</p>
                  <p><strong>Project Type:</strong><br /><AnimatedText ref={bytes101TextRef} type="project"> React</AnimatedText></p>
                  <p><strong>Role:</strong><br /> Concept / Model / Development</p>
                </ProjectCard>
          
            {/*       <ProjectCard 
                     deform
                     onMoreClick={() => {
                    console.log('More button clicked, triggering animation');
                    bytes101TextRef.current?.animate();
                  }}
                  title="CloudTunnel"
                  image="/images/corp/dornbach.jpg"
                  alt="Dornbach"
                  link="https://cloudtunnels.vercel.app/"
                  text="Expo installation prototype engine for a physical installation piece at the Milan Design Week 2026."
                  className="PlaygroundProject"
                    client={{
                    name: "SMMD Team |",
                    logo: "/images/agencies/SMMD.png",
                    //website: "https://www.smmd.team/"
                }}   
                  logoWidth={350}
                  logoHeight={90}
                  logoStyle={{
                    height: '30px',
                    width: 'auto',   
                    maxWidth: '100%'
                  }}   
                >
                  <p>Expo installation-piece unfinished prototype</p>
                  <p><strong>Project Type:</strong><br /><AnimatedText ref={bytes101TextRef} type="project"> Three.js, React, GLSL (Shader), Next.js, GSAP </AnimatedText></p>
                  <p><strong>Role:</strong><br /> Code / Cloud visuals</p>
                </ProjectCard>

         

              <ProjectCard 
                deform
                  onMoreClick={() => {
                    console.log('Rehau More button clicked, triggering animation');
                    bytes101TextRef.current?.animate();
                  }}
                  title="Rehau"
                  image="/images/corp/rehau.jpg"
                  alt="Rehau"
                  //link="https://cubistic.vercel.app"
                  text="Product showcase for the International Door & Window manufacturer."
                  className="PlaygroundProject"
                    client={{
                    name: "SMMD Team |",
                    logo: "/images/agencies/SMMD.png",
                    //website: "https://www.smmd.team/"
                 }}   
                  logoWidth={350}
                  logoHeight={90}
                  logoStyle={{
                    height: '30px',
                    width: 'auto',   
                    maxWidth: '100%'
                  }}   
                   modalContent={{
                    description: "An interactive 3D product showcase featuring various models of Rehau products. I made animations and parsed models, updated jsx, converted to WebXR.",
                    images: [ 
                     { src: "/images/rehau/rehau1.jpg", alt: "Project Screenshot 1" },
                     { src: "/images/rehau/rehau2.jpg", alt: "Project Screenshot 2" },
                     { src: "/images/rehau/rehau3.jpg", alt: "Project Screenshot 3" },
                     { src: "/images/rehau/rehau3B.jpg", alt: "Project Screenshot 4" },
                     { src: "/images/rehau/rehau4.jpg", alt: "Project Screenshot 5" },

                    ]
                  }}
                >
                  <p>Project In development</p>
                  <p><strong>Project Type:</strong><br /><AnimatedText ref={bytes101TextRef} type="project"> React</AnimatedText></p>
                  <p><strong>Role:</strong><br /> 3D model implementation & animation / WebXR implementation</p>
                </ProjectCard>
                        Playground Section    */}  

                 
            

             {/*  



                


                      <ProjectCard 
                    deform
                    onMoreClick={() => {
                      console.log('S&B More button clicked, triggering animation');
                      qcTextRef.current?.animate();
                    }}
                      title="Schrödinger & Bohr Quantum Pocketwatches "
                      image="/images/JPL3Poster_QC.jpg"
                      alt="Quantum Pocketwatch Company"
                      link="https://quantum-pocketwatch.vercel.app/"
                      text="<strong>Experimental / Desktop Only</strong>. Featuring custom 3D models and interactions." 
                      className="PlaygroundProject"
                    >
                      <p>Visual Concept Experiment</p>
                      <p><strong>Tools:</strong><br /><AnimatedText ref={qcTextRef} type="project">Three.js / React / R3F  / GSAP / Router / Next.js / Blender</AnimatedText></p>
                      <p><strong>Role:</strong><br /> Concept / Animation / Dev</p>
                    </ProjectCard>
                <ProjectCard 
                  onMoreClick={() => {
                    console.log('CubeSite More button clicked, triggering animation');
                    bytes101TextRef.current?.animate();
                  }}
                  title="Cubes"
                  image="/images/JPL3Poster_3D.jpg"
                  alt="CubeSite"
                  link="https://cubistic.vercel.app"
                  text="Featuring scripted 3D, interaction and animations."
                  className="PlaygroundProject"
                >
                  <p>Site Demo In development</p>
                  <p><strong>Project Type:</strong><AnimatedText ref={bytes101TextRef} type="project"> Three.js / React</AnimatedText></p>
                  <p><strong>Role:</strong> R3F concept architect & creator</p>
                </ProjectCard>
           
            
             
             {!isMobile && (
                  <>
            
                    <ProjectCard 
                      onMoreClick={() => {
                        console.log('streetlamp More button clicked, triggering animation');
                        streetlampTextRef.current?.animate();
                      }}
                      title="Streetlamp 2044"
                      image="/images/JPL3Poster_R3F.jpg"
                      alt="Streetlamp 2044"
                      text="<strong>Experimental</strong>. Featuring custom audiotracks, 3D models and animations."
                      link="https://jpl3d2.vercel.app/"
                      className="PlaygroundProject"
                    >
                      <p>R3F Concept Demo</p>
                      <p><strong>Tools:</strong><AnimatedText ref={streetlampTextRef} type="project">Three.js / React / R3F3 Fiber / GSAP / Blender</AnimatedText></p>
                      <p><strong>Role:</strong> Concept / Animation / Dev</p>
                      <p><strong>Duration:</strong> 3 weeks</p>
                      <p><strong>Info:</strong> An immersive 3D experience exploring a scifi landscape through motion and interaction.</p>
                    </ProjectCard>
                    <ProjectCard 
                      onMoreClick={() => {
                        console.log('Facility More button clicked, triggering animation');
                        facilityTextRef.current?.animate();
                      }}
                      title="The Facility"
                      image="https://cdna.artstation.com/p/assets/images/images/077/341/642/large/jan-peiro-box1.jpg?1719257986"
                      alt="The Facility"
                      text="<strong>Experimental / Desktop Only</strong>. Featuring custom audiotracks, 3D models and animations."
                      link="https://facility3.vercel.app/"
                      className="PlaygroundProject"
                    >
                      <p>Visual Concept Demo</p>
                      <p><strong>Tools:</strong><AnimatedText ref={facilityTextRef} type="project">Three.js / React / R3F3 Fiber / GLSL / GSAP / Blender / Adobe Suite</AnimatedText></p>
                      <p><strong>Role:</strong> Concept / Animation / Dev</p>
                      <p><strong>Duration:</strong> 3 weeks</p>
                      <p><strong>Info:</strong> A mysterious facility exploring the intersection of architecture and digital art.</p>
                    </ProjectCard>

                    */}
        
                  </div>
            </section>

           
            <div data-section="product-heading"></div>
            <section id="product" className={`${styles.content} ${styles.scrollTarget}`} aria-labelledby="product">
          
             <SectionTracker onSectionChange={setActiveSection} />
            <h2 style={{paddingTop: "5rem"}}>
              <AnimatedText ref={productHeadingRef}>Product Prototype Case</AnimatedText>
            </h2>
            <div style={{height: '0.1rem', marginBottom: '3rem'}}>Tap or click the images.</div>
              
              <div className={styles.divider3}></div>
              <div className={styles.introText}>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white', paddingTop: "3rem" }}>
                  Project: <span style={{ fontSize: '1.2rem', fontWeight: 'normal', color: '#acfeff' }}>&nbsp;Mercedes Benz dealership award.</span>
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white' }}>
                  Client: <span style={{ fontSize: '1.2rem', fontWeight: 'normal', color: '#acfeff' }}>&nbsp;Sieber & Wolf&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;</span>
                  
                  <Image src="/images/agencies/sw_neu_white.png" alt="Sieber & Wolf"  width={33} height={16} />
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white' }}>
                  My Task: <span style={{ fontSize: '1.2rem', fontWeight: 'normal', color: '#acfeff', marginBottom:'3rem', display: 'block', lineHeight: '1.4' }}>Invent a new type of dealership award for Mercedes Benz. I thought up the concept, designed the whole piece including UI and put together a working tech-stack for a fully functional prototype.</span>
                </div>
              </div>
              <ThrowableImages />
            </section>


            <div data-section="motion-heading"></div>
              <section id="motion" className={`${styles.content} ${styles.scrollTarget}`} aria-labelledby="motion">
             <SectionTracker onSectionChange={setActiveSection} />
            <h2 style={{paddingTop: "5rem"}}>
              <AnimatedText ref={motionHeadingRef}>Motion Cases</AnimatedText>
            </h2>
            <div style={{height: 'auto', marginBottom: '1.4rem'}}>Video Edit / 2D / 3D</div>
            <div className={styles.divider3}></div>
            <div className={styles.projectsGrid} role="grid" aria-label="Showcase projects">
    

            <h2 style={{paddingTop: "1rem", fontSize: '1.5rem', color: "#a2feff"}}>Long Reel 2025</h2>
            <div>
            <div style={{height: 'auto', paddingTop: "0.2rem",  color: "#fff"}}>
            <p>2D / 3D Motion Reel featuring Commercial and Personal Work in Concept, 3D Modeling, Motion, VFX, Design, Post-Production.</p></div>
            <div style={{height: 'auto', paddingTop: "0.2rem", color: "#fff"}}>
            <p><strong>Tools:</strong><br />Cinema4D, After Effects, Duik, Bodymovin, Red Giant, Element3D, Stardust, Corona,   Octane, Redshift, Media Encoder</p>
            </div>
            <div style={{height: 'auto', paddingTop: "0.2rem",  color: "#fff"}}>
            <p><strong>Role:</strong><br /> Concept / Animation / Modeling / Post-Production</p>
            </div>
           
             
            
                    
              <div id='muxPlayer' style={{ 
              borderRadius: '15px',
                    }}>
                <div id='holder' style={{ 
                  width: '100%', 
                  maxWidth: '850px',
                  margin: '0',
                  position: 'relative',
                  borderRadius: '15px',
                  overflow: 'hidden',
                  boxShadow: '0 0 80px rgba(69, 218, 255, 0.7), 0 0 20px rgba(0, 0, 0, 0.2)'
                }}>
                  <MuxPlayer
                    playback-id="Li7lobGhBKhtYMn9HqXmm4005O00fWpbrVHLfiDePuTxA"
                    poster="https://image.mux.com/Li7lobGhBKhtYMn9HqXmm4005O00fWpbrVHLfiDePuTxA/thumbnail.png?width=960&height=540&time=12"
                    controls
                    disableTracking={true}
                    style={{ 
                      width: '100%', 
                      height: '100%',
                      display: 'block',
                    }}
                    accent-color="#0a5fcf"
                    primary-color="#ffffff"
                    secondary-color="transparent"
                  />
                </div>
            </div>
          </div>
          <h2 style={{paddingTop: "1rem", fontSize: '1.40rem', color: "#a2feff"}}>Short Reel 2025</h2>
            <div style={{height: '0.1rem', marginBottom: '1.5rem',marginTop: '-1.3rem', color: "#fff"}}>Bam</div>
              <div id='muxPlayer' style={{ 
                      borderRadius: '15px',
                    }}>
                <div id='holder' style={{ 
                  width: '100%', 
                  maxWidth: '850px',
                  margin: '0',
                  position: 'relative',
                  borderRadius: '15px',
                  overflow: 'hidden',
                  boxShadow: '0 0 80px rgba(69, 218, 255, 0.7), 0 0 20px rgba(0, 0, 0, 0.2)'
                }}>
                  <MuxPlayer
                    playback-id="jQpM2jwUgrzmGjMoY8UIG7tUXHSaBK6zvWXIlqxJkMs"
                    poster="https://image.mux.com/jQpM2jwUgrzmGjMoY8UIG7tUXHSaBK6zvWXIlqxJkMs/thumbnail.png?width=960&height=540&time=18"
                    controls
                    disableTracking={true}
                    style={{ 
                      width: '100%', 
                      height: '100%',
                      display: 'block',
                    }}
                    accent-color="#0a5fcf"
                    primary-color="#ffffff"
                    secondary-color="transparent"
                  />
                </div>
            </div>
                   {/* About section End 
                <ProjectCard 
                  title="Audi Nüremberg"
                  image="/images/corp/audi.jpg"
                  alt="Audi Nüremberg"
                  text="Cinemascreen sized animation for a VIP Event"
                  client={{
                    name: "Planstand |",
                    website: "https://www.planstand.com/",
                    logo: "/images/agencies/planstand_logo.png"
                  }}
                  logoWidth={300}
                  logoHeight={50}
                  logoStyle={{
                    height: '20px',  // Directly set the height
                    width: 'auto',   // Let width adjust to maintain aspect ratio
                    maxWidth: '100%' // Ensure it doesn't overflow
                  }}
                  modalContent={{
                    description: `10 Minute long foreground / backdrop screen animation for VIP event, tailored to a stage setup featuring live dancers and a hi-tech sprinkler installation that could depict the Audi logo and more.
                    <p>Animated excerpts can be seen in the motion reel</p>`,
                    images: [
                      { src: "/images/audi_1.jpg", alt: "Project Screenshot 1" },
                      { src: "/images/audi_2.jpg", alt: "Project Screenshot 2" },
                      { src: "/images/audi_3.jpg", alt: "Project Screenshot 3" },
                      { src: "/images/audi_4.jpg", alt: "Project Screenshot 4" },
                      { src: "/images/audi_5.jpg", alt: "Project Screenshot 6" },
                      { src: "/images/audi_6.jpg", alt: "Project Screenshot 8" },
                    ]
                  }}
                >
                  <p>Animation Event</p>
                  <p><strong>Target Audience:</strong> Showroom visitors</p>
                  <p><strong>Project Type:</strong> After Effects / Cinema4D</p>
                  <p><strong>Role:</strong> Lead Designer / animator</p>
                </ProjectCard>
                <ProjectCard 
                  title="Mercedes Benz Animation"
                  image="/images/corp/mercedes.jpg"
                  alt="Mercedes Benz Animation"
                  text="Logo animation for Mercedes Benz"
                  client={{
                    name: "Sieber & Wolf |",
                    website: "https://sieberundwolf.de/",
                    logo: "/images/agencies/sw_neu_white.png"
                  }}
                  logoWidth={300}
                  logoHeight={50}
                  logoStyle={{
                    height: '20px',  // Directly set the height
                    width: 'auto',   // Let width adjust to maintain aspect ratio
                    maxWidth: '100%' // Ensure it doesn't overflow
                  }}
                  modalContent={{
                    description: `Logo animation for Mercedes Benz.

                    <p>Animated excerpts can be seen in the motion reel</p>`,
                    images: [
                      { src: "/images/mercedes0.jpg", alt: "Project Screenshot 1" },
                      { src: "/images/mercedes1.jpg", alt: "Project Screenshot 1" },
                      { src: "/images/mercedes2.jpg", alt: "Project Screenshot 2" },
                    ]
                  }}
                >
                  <p>Logo Animation</p>
                  <p><strong>Project Type:</strong> After Effects / Cinema4D</p>
                  <p><strong>Role:</strong> Lead Designer / animator</p>
                </ProjectCard>
                <ProjectCard 
                  title="Airbus Group"
                  image="/images/corp/airbus.jpg"
                  alt="Audi Nüremberg"
                  text="Multimonitor animation for the Airbus Showroom Ottobrunn"
                  client={{
                    name: "SMMD Team |",
                    logo: "/images/agencies/SMMD_wide.png",
                    website: "https://www.smmd.team/",
                  }}
                  logoWidth={300}
                  logoHeight={50}
                  logoStyle={{
                    height: '20px',  // Directly set the height
                    width: 'auto',   // Let width adjust to maintain aspect ratio
                    maxWidth: '100%' // Ensure it doesn't overflow
                  }}
                  modalContent={{
                    description: `Multimonitor animation for the <strong>Airbus Showroom Ottobrunn</strong>.
  
                   <p>Animated excerpts can be seen in the motion reel</p>`,
                    images: [
                      { src: "/images/airbus_ottobrunn/video/1C.jpg", alt: "Project Screenshot 1" },
                      { src: "/images/airbus_ottobrunn/video/1.jpg", alt: "Project Screenshot 2" },
                      { src: "/images/airbus_ottobrunn/video/2.jpg", alt: "Project Screenshot 3" },
                      { src: "/images/airbus_ottobrunn/video/3.jpg", alt: "Project Screenshot 4" },
                      { src: "/images/airbus_ottobrunn/video/6.jpg", alt: "Project Screenshot 6" },
                      { src: "/images/airbus_ottobrunn/video/8.jpg", alt: "Project Screenshot 8" },
                    ]
                  }}
                >
                  <p>Multi Monitor Animation</p>
                  <p><strong>Target Audience:</strong> Showroom visitors</p>
                  <p><strong>Project Type:</strong> After Effects / Cinema4D</p>
                  <p><strong>Role:</strong> Lead Designer / animator</p>
                </ProjectCard>
                <ProjectCard 
                  title="MTU Aero-Engines"
                  image="/images/corp/mtu.jpg"
                  alt="Audi Nüremberg"
                  text="Multimonitor animation for the MTU Tradefair Booth at the Paris Intnl. Airshow"
                  client={{
                    name: "VRPE |",
                    logo: "/images/agencies/vrpe_logoNew.png",
                  }}
                  logoWidth={306}
                  logoHeight={25}
                  logoStyle={{
                    height: '10px',  // Directly set the height
                    width: 'auto',   // Let width adjust to maintain aspect ratio
                    maxWidth: '100%' // Ensure it doesn't overflow
                  }}
                  modalContent={{
                    description: `Multimonitor animation for the <strong>Paris International Airshow</strong> Exhibition Booth.
  
                   <p>Animated excerpts can be seen in the motion reel</p>`,
                    images: [
                      { src: "/images/mtu1.jpg", alt: "Project Screenshot 1" },
                      { src: "/images/mtu4.jpg", alt: "Project Screenshot 2" },
                      { src: "/images/mtu5.jpg", alt: "Project Screenshot 3" },
                      { src: "/images/mtu6.jpg", alt: "Project Screenshot 4" },
                      { src: "/images/mtu2.jpg", alt: "Project Screenshot 6" },
                      { src: "/images/mtu7.jpg", alt: "Project Screenshot 8" },
                    ]
                  }}
                >
                  <p>Multi Monitor Animation</p>
                  <p><strong>Target Audience:</strong> Showroom visitors</p>
                  <p><strong>Project Type:</strong> After Effects / Cinema4D</p>
                  <p><strong>Role:</strong> Solo Visual Concept, Designer & Animator</p>
                </ProjectCard>

                 <HorizontalScroller label="Selected work" snap>
              {projects.map((p) => (
                <article key={p.slug} className="hs-card">
                     <ProjectCard
                  onMoreClick={() => {
                    console.log('citylink1 More button clicked, triggering animation');
                    citylink1TextRef.current?.animate();
                  }} 
                  title="CityLink Info Page"
                  image="/images/corp/sb4.jpg"
                  alt="CityLink Info Page"
                  link="https://sbinfo1.vercel.app"
                  text="A GDPR-compliant info page for a civics oriented app."
                
               
                  client={{
                    name: "CityLink |",
                    logo: "/images/citylinklongwhite.svg",
                    website: "https://sbinfo1.vercel.app",
                  }}
                  logoWidth={300}
                  logoHeight={50}
                  logoStyle={{
                    height: '30px',  
                    width: 'auto', 
                    maxWidth: '100%'
                  }}

                >
                  <p><strong>Target Audience:</strong> Municipal officials</p>
                  <p><strong>Project Type:</strong> Infopage about the Neighborhood Clean-up mobile App</p>
                  <p><strong>Role:</strong> Design & Development</p>
                  <p><strong>Duration:</strong> 4 days</p>
                  <p><strong>Tools:</strong><AnimatedText ref={citylink1TextRef} type="project"> Next.js, react</AnimatedText></p>
                  <p><strong>Info:</strong> The app this page describes is currently in development and visible / testable in the projectCards below.</p>
                </ProjectCard>
              
               <ProjectCard 
                 onMoreClick={() => {
                  console.log('bumpi More button clicked, triggering animation');
                  bumpiTextRef.current?.animate();
                }}
                  title="Bumpi App"
                  image="/images/corp/sb3.jpg"
                  alt="Bumpi App"
                  link="https://sb202.vercel.app"
                  textPosition="bottom"
                  text={`<b>Current Project Pre-Alpha Demo.</b>
                  <br />
                  <br />
                  A GDPR-compliant civics-oriented app designed to help keep local neighborhoods clean. Some features get enabled and disabled based on current development stage.  
                   <br /> <br />The app uses geofencing, optional geolocation, text-input, voice-to-text. Hash3 deviceID, -ip address and user-agent scrambling and other security features feeding into a near real-time municipal dashboard.`}
                  client={{
                    name: "Bumpi App |",
                    logo: "/images/bumpilongwhite.svg",
                    website: "https://sbinfo1.vercel.app"
                  }}
                  logoWidth={250}
                  logoHeight={40}
                  logoStyle={{
                    top: '15px',
                    height: '25px',
                    width: 'auto',   
                    maxWidth: '100%'
                  }}
                >
                  <p><strong>Target Audience:</strong> Municipal Citizens</p>
                  <p><strong>Project Type:</strong> Neighborhood clean-up App</p>
                  <p><strong>Role:</strong> Design & Development</p>
                  <p><strong>Tools:</strong><AnimatedText ref={bumpiTextRef} type="project"> Next.js, Supabase, Openstreetmap,</AnimatedText></p>
                  <p><strong>Features:</strong> Game Mode, Leaderboard, Score Distribution, manual or automatic Geolocation, Rate Limiting, CSRF Prevention, XSS Prevention, RLS, Optional Analytics, Optional Auth, Hashed IP Geofencing, Comprehensive Crash Guarding, i18n multilanguage support</p>
                  <p><strong>Goal:</strong> Make something fun, easy to use and secure in compliance with GDPR. At the same time making for a more streamlined and efficient process for municipal officials to manage environmental reports.</p>
                </ProjectCard>

                </article>
              ))}
            </HorizontalScroller>

               */}
 
              </div> 
            </section>
           
            {/*   MOTION ENDS HERE             <hr className={styles.divider2} /> */}  
            <div data-section="contact"></div>
            <section id="contact" className={`${styles.content} ${styles.scrollTarget}`} aria-labelledby="contact">
            
             <SectionTracker onSectionChange={setActiveSection} />
            <h2 style={{paddingTop: "5rem"}}>
              <AnimatedText ref={contactHeadingRef}>Contact</AnimatedText>
            </h2>
            <div style={{height: '0.1rem', marginBottom: '3rem', fontSize: '1.2rem'}}>Get in touch. I'll get back to you.</div>
                          <div style={{width: '30rem'}} className={styles.divider3}></div>
                          <div style={{height: '0.1rem', marginBottom: '3rem'}}></div>
              <ContactForm />
            </section>
        </div>
      </main>
      <footer className={styles.footer} role="contentinfo">
        <div className={styles.footerContainer}>
          <nav className={styles.footerLinks} role="navigation" aria-label="Footer navigation">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth'})}
              className={styles.backToTopFooter}
              aria-label="Back to top"
            >
              ↑
            </button>
            <div style={{fontSize: '1.2rem'}}>
            <p>&copy; <CopyrightYear /> Jan Peiro</p>
            </div>
           {/*   <button 
              onClick={() => window.open('https://github.com/JOPL11/jpl3', '_blank', 'noopener,noreferrer')} 
              className={styles.footerLink} 
              aria-label="View on GitHub"
            >
              GitHub
            </button>
              <BelowFooterWorld />  <div  >
            <Link href="/blog" className={styles.footerLink}>
                  DevBlog
                </Link>
                </div>
                            <button 
              onClick={(e) => {
                e.preventDefault();
                setShowImpressumModal(true);
              }} 
              className={styles.footerLink} 
              aria-label="Impressum"
            >
              Impressum
            </button>   */}
          <button 
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              openModal(<PrivacyContent />, 'privacyModal');
            }} 
            className={styles.footerLink} 
            aria-label="Privacy Policy"
          >
            Privacy Policy
          </button>
          <button 
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              openModal(
                <PrivacyContent scrollToTerms />, 
                'privacyModal'
              );
            }} 
            className={styles.footerLink} 
            aria-label="Terms of Service"
          >
            Terms of Service
          </button>
            <button 
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })} 
              className={styles.footerLink} 
              aria-label="Contact"
            >
              Contact
            </button>
              <a 
                href="/assets/CV_2026_JanPeiro.pdf" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.footerLink}
                aria-label="Curriculum Vitae"
                style={{ textAlign: 'left', display: 'inline-block' }}
              >
                CV
              </a>
          </nav>
        </div>      
      </footer> 
      </div>
    </div>
  );
}
