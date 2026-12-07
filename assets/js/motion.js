/**
 * KhasMilk — Motion & Scroll Choreography
 * Uses GSAP + ScrollTrigger (compositor-friendly transform & opacity only)
 * with an IntersectionObserver fallback and strict prefers-reduced-motion support.
 */

export function initMotion() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealElements = Array.from(document.querySelectorAll(".reveal-item"));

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

    const heroItems = document.querySelectorAll("[data-hero-reveal]");
    if (heroItems.length) {
      gsap.fromTo(
        heroItems,
        { y: 10 },
        {
          y: 0,
          duration: 0.55,
          stagger: 0.05,
          ease: "power3.out",
          clearProps: "transform",
          onComplete: () => heroItems.forEach((el) => el.classList.add("is-visible")),
        }
      );
    }

    const scrollItems = revealElements.filter((el) => !el.hasAttribute("data-hero-reveal"));
    scrollItems.forEach((el) => {
      const delay = parseFloat(el.dataset.delay || "0");
      gsap.fromTo(
        el,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          delay,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
          onComplete: () => el.classList.add("is-visible"),
        }
      );
    });
    return;
  }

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
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }
}
