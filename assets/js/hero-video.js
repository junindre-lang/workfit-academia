(() => {
  const hero = document.querySelector("#hero");
  const video = document.querySelector("#hero-video");
  const heroContent = hero?.querySelector(".hero-content");
  const scrim = hero?.querySelector(".hero-scrim");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!hero || !video) {
    return;
  }

  const showStaticFallback = () => {
    video.style.display = "none";
  };

  video.addEventListener("canplay", () => {
    video.style.display = "block";
  }, { once: true });
  video.addEventListener("error", showStaticFallback);

  if (reducedMotion.matches) {
    video.pause();
    video.currentTime = 0;
    showStaticFallback();
  }

  if (!reducedMotion.matches) {
    video.play().catch(() => {
      showStaticFallback();
    });
    hero.classList.add("hero-ready");
    window.setTimeout(() => {
      hero.classList.add("hero-intro-complete");
    }, 3500);
  }

  const revealItems = document.querySelectorAll(
    "[data-reveal], #modalidades article, #sobre [data-reveal], #planos article, #app li"
  );
  revealItems.forEach((item) => item.setAttribute("data-reveal", ""));
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const initMotion = () => {
    if (reducedMotion.matches) {
      if (heroContent) {
        heroContent.style.opacity = "1";
        heroContent.style.transform = "none";
      }
      if (scrim) scrim.style.opacity = "0.7";
      return;
    }

    if (window.Lenis) {
      const lenis = new Lenis({
        duration: 1.12,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.05
      });
      lenis.on("scroll", () => {
        if (window.ScrollTrigger) window.ScrollTrigger.update();
      });
      const raf = (time) => {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      };
      window.requestAnimationFrame(raf);
    }

    if (!window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    const durationReady = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;

      gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=140%",
          scrub: 0.6,
          pin: true,
          invalidateOnRefresh: true
        }
      }).to({}, {
        duration: 1,
        onUpdate() {
          const progress = this.progress();
          if (progress > 0.01 && video.readyState >= 1) {
            video.pause();
            const targetTime = video.duration * progress;
            const quantizedTime = Math.round(targetTime * 30) / 30;
            if (Math.abs(video.currentTime - quantizedTime) > 1 / 30) {
              video.currentTime = quantizedTime;
            }
          } else if (progress <= 0.01 && video.paused) {
            video.play().catch(() => {});
          }
        },
        onComplete() {
          video.pause();
        }
      });

      const revealAt = 3.5 / video.duration;
      gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=140%",
          scrub: 0.6
        }
      }).to(heroContent, {
        opacity: 1,
        y: 0,
        duration: 1 - revealAt,
        ease: "power2.out"
      }, revealAt).to(scrim, {
        opacity: 1,
        duration: 1 - revealAt,
        ease: "power2.out"
      }, revealAt);
    };

    if (video.readyState >= 1) {
      durationReady();
    } else {
      video.addEventListener("loadedmetadata", durationReady, { once: true });
    }

    if (revealItems.length && window.gsap) {
      gsap.utils.toArray(revealItems).forEach((item) => {
        gsap.to(item, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: item,
            start: "top 88%",
            once: true
          }
        });
      });
    }
  };

  if (document.readyState === "complete") {
    initMotion();
  } else {
    window.addEventListener("load", initMotion, { once: true });
  }
})();
