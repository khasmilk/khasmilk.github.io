/**
 * [BRAND NAME] — Motion & Scroll Choreography
 * Uses GSAP + ScrollTrigger (compositor-friendly transform & opacity only)
 * with an IntersectionObserver fallback and strict prefers-reduced-motion support.
 */

export function initMotion({ onTimelineProgress } = {}) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealElements = Array.from(document.querySelectorAll(".reveal-item"));

  // Immediately reveal everything if reduced motion is requested
  if (prefersReducedMotion) {
    document.documentElement.classList.remove("motion-armed");
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  if (hasGsap) {
    const { gsap, ScrollTrigger } = window;
    document.documentElement.classList.add("has-gsap");
    gsap.registerPlugin(ScrollTrigger);

    // 1. Subtle above-the-fold Hero polish (keeps LCP text immediately visible; gentle y settle)
    const heroItems = document.querySelectorAll("[data-hero-reveal]");
    if (heroItems.length) {
      gsap.fromTo(
        heroItems,
        { y: 12 },
        {
          y: 0,
          duration: 0.6,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
          onComplete: () => heroItems.forEach((el) => el.classList.add("is-visible")),
        }
      );
    }

    // 2. Scroll-triggered reveals for below-the-fold sections & cards
    const scrollItems = revealElements.filter((el) => !el.hasAttribute("data-hero-reveal"));
    scrollItems.forEach((el) => {
      const delay = parseFloat(el.dataset.delay || "0");
      gsap.fromTo(
        el,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.62,
          delay,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
          onComplete: () => el.classList.add("is-visible"),
        }
      );
    });

    // 3. Farm-to-Doorstep Scrubbed Process Timeline
    const timelineSection = document.getElementById("timeline-track-wrapper");
    const progressLine = document.getElementById("timeline-progress-line");
    if (timelineSection && progressLine) {
      gsap.fromTo(
        progressLine,
        { scaleX: 0.25 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: timelineSection,
            start: "top 75%",
            end: "bottom 55%",
            scrub: 0.4,
            onUpdate: (self) => {
              if (typeof onTimelineProgress === "function") {
                const idx = Math.min(3, Math.floor(self.progress * 4));
                onTimelineProgress(idx);
              }
            },
          },
        }
      );
    }
    return;
  }

  // Lightweight IntersectionObserver fallback (zero external dependencies)
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }
}
