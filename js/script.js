(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle?.setAttribute("aria-expanded", "false");
    });
  });

  // Scroll progress stays lightweight and is updated once per animation frame.
  const progress = document.getElementById("scrollProgress");
  let scrollQueued = false;
  const updateScrollProgress = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
      scrollQueued = false;
    });
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Editorial reveal system with a measured stagger rather than scattered motion.
  const revealTargets = document.querySelectorAll(
    ".section-label, .about-layout, .stack-heading, .skill-card, .work-heading, .project-card, .archive-list article, .journey-grid, .timeline article, .credentials, .closing-inner, .contact-layout, .intro-strip"
  );

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    revealTargets.forEach((el, index) => {
      if (el.matches(".skill-card, .project-card, .archive-list article, .timeline article")) {
        el.style.setProperty("--reveal-delay", `${(index % 4) * 65}ms`);
      }
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }

  // Pointer glow and subtle 3D tilt on the project and capability surfaces.
  const glow = document.querySelector(".cursor-glow");
  let pointerFrame = 0;
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    if (glow) {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        glow.style.left = `${event.clientX}px`;
        glow.style.top = `${event.clientY}px`;
      });
    }
  }, { passive: true });

  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".project-card, .skill-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--tilt-x", `${(-y * 5).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${(x * 6).toFixed(2)}deg`);
        card.style.setProperty("--shine-x", `${(x + 0.5) * 100}%`);
        card.style.setProperty("--shine-y", `${(y + 0.5) * 100}%`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }

  // Interactive, perspective-projected 3D wireframe globe. No external runtime or CDN dependency.
  const canvas = document.getElementById("heroCanvas");
  const ctx = canvas?.getContext("2d", { alpha: true });
  const visual = document.getElementById("heroVisual");

  if (canvas && ctx && visual) {
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let lastTime = 0;
    const stars = Array.from({ length: 105 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.35 + Math.random() * 1.25,
      depth: 0.25 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2
    }));

    const resize = () => {
      const rect = visual.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (point, rotationX, rotationY, radius, camera) => {
      const cosY = Math.cos(rotationY);
      const sinY = Math.sin(rotationY);
      const cosX = Math.cos(rotationX);
      const sinX = Math.sin(rotationX);
      const x1 = point.x * cosY + point.z * sinY;
      const z1 = -point.x * sinY + point.z * cosY;
      const y1 = point.y * cosX - z1 * sinX;
      const z2 = point.y * sinX + z1 * cosX;
      const scale = camera / (camera - z2 * radius);
      return {
        x: width * 0.57 + x1 * radius * scale,
        y: height * 0.43 + y1 * radius * scale,
        z: z2,
        scale
      };
    };

    const draw = (time) => {
      if (!width || !height) resize();
      const elapsed = Math.min(32, time - (lastTime || time));
      lastTime = time;
      if (!reducedMotion) {
        pointerX += (targetX - pointerX) * 0.045;
        pointerY += (targetY - pointerY) * 0.045;
      }

      ctx.clearRect(0, 0, width, height);

      // Distant particles create depth without overwhelming the typography.
      stars.forEach((star) => {
        const drift = reducedMotion ? 0 : time * 0.000012 * star.depth;
        const sx = ((star.x + drift) % 1) * width;
        const sy = star.y * height;
        const pulse = 0.35 + (Math.sin(time * 0.001 + star.phase) + 1) * 0.22;
        ctx.beginPath();
        ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(173, 215, 224, ${pulse * star.depth})`;
        ctx.fill();
      });

      const radius = Math.min(width * 0.31, height * 0.34, 152);
      const rotationY = (reducedMotion ? 0.42 : time * 0.00019) + pointerX * 0.55;
      const rotationX = 0.24 + pointerY * 0.42;
      const camera = radius * 4.1;
      const centerX = width * 0.57;
      const centerY = height * 0.43;

      const aura = ctx.createRadialGradient(centerX, centerY, radius * 0.05, centerX, centerY, radius * 1.75);
      aura.addColorStop(0, "rgba(72,224,192,0.14)");
      aura.addColorStop(0.46, "rgba(84,110,180,0.055)");
      aura.addColorStop(1, "rgba(8,11,20,0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // Globe latitude curves.
      for (let lat = -Math.PI / 2 + 0.22; lat < Math.PI / 2; lat += Math.PI / 9) {
        ctx.beginPath();
        let first = true;
        let depthTotal = 0;
        const points = [];
        for (let step = 0; step <= 72; step++) {
          const lon = (step / 72) * Math.PI * 2;
          const point = {
            x: Math.cos(lat) * Math.cos(lon),
            y: Math.sin(lat),
            z: Math.cos(lat) * Math.sin(lon)
          };
          const p = project(point, rotationX, rotationY, radius, camera);
          points.push(p);
          depthTotal += p.z;
        }
        const avgDepth = depthTotal / points.length;
        points.forEach((p) => {
          if (first) { ctx.moveTo(p.x, p.y); first = false; }
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.strokeStyle = avgDepth > 0 ? "rgba(72,224,192,0.48)" : "rgba(125,145,191,0.13)";
        ctx.lineWidth = avgDepth > 0 ? 0.9 : 0.65;
        ctx.stroke();
      }

      // Globe longitude curves.
      for (let lon = 0; lon < Math.PI * 2; lon += Math.PI / 10) {
        ctx.beginPath();
        let first = true;
        let depthTotal = 0;
        const points = [];
        for (let step = 0; step <= 44; step++) {
          const lat = -Math.PI / 2 + (step / 44) * Math.PI;
          const point = {
            x: Math.cos(lat) * Math.cos(lon),
            y: Math.sin(lat),
            z: Math.cos(lat) * Math.sin(lon)
          };
          const p = project(point, rotationX, rotationY, radius, camera);
          points.push(p);
          depthTotal += p.z;
        }
        const avgDepth = depthTotal / points.length;
        points.forEach((p) => {
          if (first) { ctx.moveTo(p.x, p.y); first = false; }
          else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = avgDepth > 0 ? "rgba(130,159,255,0.34)" : "rgba(130,159,255,0.10)";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      // Luminous control points at the wireframe intersections.
      for (let lat = -Math.PI / 2 + 0.22; lat < Math.PI / 2; lat += Math.PI / 9) {
        for (let lon = 0; lon < Math.PI * 2; lon += Math.PI / 10) {
          const point = {
            x: Math.cos(lat) * Math.cos(lon),
            y: Math.sin(lat),
            z: Math.cos(lat) * Math.sin(lon)
          };
          const p = project(point, rotationX, rotationY, radius, camera);
          if (p.z < -0.08) continue;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.7, 1.65 * p.scale), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(151, 255, 224, ${0.38 + p.z * 0.4})`;
          ctx.fill();
        }
      }

      // Tilted orbital paths around the globe.
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-0.48 + pointerX * 0.1);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.66, radius * 0.49, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(72,224,192,0.38)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.rotate(1.06);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.43, radius * 0.55, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(173,145,255,0.29)";
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.restore();

      if (!reducedMotion) frame = requestAnimationFrame(draw);
    };

    visual.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const rect = visual.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });
    visual.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; });
    window.addEventListener("resize", resize, { passive: true });
    resize();
    frame = requestAnimationFrame(draw);
    if (reducedMotion) {
      cancelAnimationFrame(frame);
      draw(0);
    }
  }

  // Current section indicator in the navigation.
  if ("IntersectionObserver" in window) {
    const sections = document.querySelectorAll("main section[id]");
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        nav?.querySelectorAll('a[href^="#"]').forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((section) => sectionObserver.observe(section));
  }
})();