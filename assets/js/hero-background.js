(() => {
  const hero = document.querySelector(".hero");
  const canvas = hero?.querySelector(".hero-canvas");
  const context = canvas?.getContext("2d");

  if (!hero || !canvas || !context) {
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const spotlight = hero.querySelector(".hero-spotlight");
  const pointer = { x: -1000, y: -1000, active: false };
  const particles = [];
  let width = 0;
  let height = 0;
  let frameId = 0;
  let lastFrame = 0;

  const createParticles = () => {
    const count = Math.min(64, Math.max(28, Math.round(width / 18)));
    particles.length = 0;

    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.6,
        speed: Math.random() * 0.22 + 0.06,
        phase: Math.random() * Math.PI * 2,
      });
    }
  };

  const resize = () => {
    const bounds = hero.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    createParticles();
    draw(0, false);
  };

  const draw = (timestamp, animate = true) => {
    if (!width || !height) {
      return;
    }

    const elapsed = Math.min((timestamp - lastFrame) / 16.67 || 1, 2);
    lastFrame = timestamp;
    context.clearRect(0, 0, width, height);

    if (pointer.active) {
      const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 300);
      glow.addColorStop(0, "rgba(242, 193, 78, 0.11)");
      glow.addColorStop(0.42, "rgba(31, 90, 153, 0.1)");
      glow.addColorStop(1, "rgba(31, 90, 153, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);
    }

    const drift = animate && !reducedMotion.matches;
    for (const particle of particles) {
      if (drift) {
        particle.y -= particle.speed * elapsed;
        particle.x += Math.sin(timestamp * 0.00035 + particle.phase) * 0.18 * elapsed;

        if (particle.y < -4) {
          particle.y = height + 4;
          particle.x = Math.random() * width;
        }
      }

      const dx = pointer.x - particle.x;
      const dy = pointer.y - particle.y;
      const distance = Math.hypot(dx, dy);

      if (pointer.active && distance < 150) {
        const opacity = (1 - distance / 150) * 0.35;
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(pointer.x, pointer.y);
        context.strokeStyle = `rgba(242, 193, 78, ${opacity})`;
        context.lineWidth = 0.7;
        context.stroke();
      }

      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = particle.phase > 3
        ? "rgba(242, 193, 78, 0.72)"
        : "rgba(255, 255, 255, 0.46)";
      context.fill();
    }

    if (drift) {
      frameId = window.requestAnimationFrame(draw);
    }
  };

  const startAnimation = () => {
    window.cancelAnimationFrame(frameId);
    if (reducedMotion.matches) {
      draw(0, false);
      return;
    }
    frameId = window.requestAnimationFrame(draw);
  };

  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.active = true;

    if (spotlight) {
      spotlight.style.setProperty("--pointer-x", `${pointer.x}px`);
      spotlight.style.setProperty("--pointer-y", `${pointer.y}px`);
    }
  }, { passive: true });

  hero.addEventListener("pointerleave", () => {
    pointer.active = false;
    pointer.x = -1000;
    pointer.y = -1000;
  });

  window.addEventListener("resize", resize, { passive: true });
  reducedMotion.addEventListener("change", startAnimation);
  resize();
  startAnimation();
})();
