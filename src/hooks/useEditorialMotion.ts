import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, type RefObject } from 'react';

let scrollTriggerRegistered = false;

function ensureScrollTrigger(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  if (!scrollTriggerRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    scrollTriggerRegistered = true;
  }
  return true;
}

/**
 * Coreografia GSAP + ScrollTrigger com energia lúdica e segura para crianças com autismo:
 * anima exclusivamente `transform` e `opacity`, respeita `prefers-reduced-motion`
 * via `gsap.matchMedia()` e garante limpeza completa com `gsap.context()`.
 */
export function useEditorialMotion(rootRef: RefObject<HTMLElement | null>, depsKey = '') {
  useEffect(() => {
    const container = rootRef.current;
    if (!container || !ensureScrollTrigger()) {
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const progressEl = container.querySelector<HTMLElement>('[data-scroll-progress]');
        if (progressEl) {
          gsap.fromTo(
            progressEl,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              transformOrigin: 'left center',
              scrollTrigger: {
                trigger: container,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.25,
              },
            },
          );
        }

        const heroItems = container.querySelectorAll<HTMLElement>('[data-reveal="hero"]');
        if (heroItems.length > 0) {
          gsap.from(heroItems, {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          });
        }

        // Flutuação gentil e contínua das peças decorativas de quebra-cabeça
        const floaters = container.querySelectorAll<HTMLElement>('[data-puzzle-float]');
        floaters.forEach((floater, index) => {
          gsap.to(floater, {
            y: index % 2 === 0 ? -9 : 9,
            rotation: index % 2 === 0 ? 4 : -4,
            duration: 3.4 + index * 0.6,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        });

        const chapters = container.querySelectorAll<HTMLElement>('[data-reveal="chapter"]');
        chapters.forEach((chapter) => {
          gsap.from(chapter, {
            y: 22,
            opacity: 0,
            duration: 0.6,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: chapter,
              start: 'top 88%',
              once: true,
            },
          });
        });

        const staggerGroups = container.querySelectorAll<HTMLElement>('[data-reveal-group]');
        staggerGroups.forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]');
          if (items.length === 0) return;
          gsap.from(items, {
            y: 18,
            opacity: 0,
            duration: 0.52,
            stagger: 0.09,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true,
            },
          });
        });
      });
    }, container);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [rootRef, depsKey]);
}

/**
 * Encaixe elástico suave ao alternar especialidades no explorador de quebra-cabeça.
 */
export function animatePanelSwap(target: HTMLElement | null) {
  if (!target || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  gsap.fromTo(
    target,
    { y: 10, scale: 0.985, opacity: 0.5 },
    { y: 0, scale: 1, opacity: 1, duration: 0.36, ease: 'back.out(1.4)', clearProps: 'transform,opacity' },
  );
}
