import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AtmosphereCanvas } from './components/AtmosphereCanvas';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatsStrip } from './components/StatsStrip';
import { ProjectsShowcase } from './components/ProjectsShowcase';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { SkillsAndStack } from './components/SkillsAndStack';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [heroReady, setHeroReady] = useState(false);
  const [prefillMessage, setPrefillMessage] = useState('');

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const rafHandler = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafHandler);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafHandler);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((href: string) => {
    const target = href.startsWith('#') ? document.querySelector(href) : null;
    if (lenisRef.current) {
      if (href === '#hero' || !target) {
        lenisRef.current.scrollTo(0, { duration: 1.1 });
      } else {
        lenisRef.current.scrollTo(target as HTMLElement, { offset: 0, duration: 1.25 });
      }
    } else if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setHeroReady(true);
    window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
  }, []);

  const handleSelectService = useCallback(
    (serviceTitle: string) => {
      setPrefillMessage(
        `Hi Aswin, I'm interested in "${serviceTitle}". Here's a quick overview of my project and ideal timeline: `
      );
      handleNavigate('#contact');
    },
    [handleNavigate]
  );

  const handleDiscussProject = useCallback(
    (projectTitle: string) => {
      setPrefillMessage(
        `Hi Aswin, I saw "${projectTitle}" in your portfolio and would like to discuss a similar project: `
      );
      handleNavigate('#contact');
    },
    [handleNavigate]
  );

  useEffect(() => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#090e1c] text-[#f5efe6]">
      {/* Persistent ambient orbs + red bokeh canvas */}
      <AtmosphereCanvas />

      {/* 5-slice chromatic glitch preloader */}
      <Preloader onComplete={handlePreloaderComplete} />

      {/* Floating glass pill navbar */}
      <Navbar onNavigate={handleNavigate} />

      <main className="relative z-10">
        <Hero ready={heroReady} onNavigate={handleNavigate} />
        <StatsStrip />
        <ProjectsShowcase onDiscussProject={handleDiscussProject} />
        <AboutSection />
        <ServicesSection onSelectService={handleSelectService} />
        <SkillsAndStack />
        <ContactSection prefillMessage={prefillMessage} />
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
