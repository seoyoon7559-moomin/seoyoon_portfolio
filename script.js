// Theme switcher: preserve the navy top bar in both color modes.
(() => {
  const root = document.documentElement;
  const button = document.getElementById("themeToggle");
  if (!button) return;
  const apply = (theme) => {
    root.dataset.theme = theme;
    const day = theme === "day";
    button.setAttribute("aria-label", day ? "Switch to night mode" : "Switch to day mode");
    button.setAttribute("aria-pressed", String(day));
    try {
      localStorage.setItem("seoyoon-portfolio-theme", theme);
      localStorage.setItem("seoyoon-theme", day ? "light" : "dark");
    } catch (error) {}
  };
  apply(root.dataset.theme === "day" ? "day" : "night");
  button.addEventListener("click", () => apply(root.dataset.theme === "day" ? "night" : "day"));
})();

// Scroll progress, active navigation and back-to-top control.
(() => {
  const progress = document.getElementById("scrollProgress");
  const topButton = document.getElementById("backToTop");
  let raf = 0;
  const update = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const amount = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progress) progress.style.transform = "scaleX(" + amount + ")";
      if (topButton) topButton.classList.toggle("visible", window.scrollY > 500);
    });
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
  if (topButton) topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();

(() => {
  const links = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window) || !links.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const active = link.getAttribute("href") === "#" + entry.target.id;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-25% 0px -65% 0px" });
  sections.forEach((section) => observer.observe(section));
})();

// Reveal rows as they enter the viewport, without hiding content when motion is reduced.
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const items = document.querySelectorAll(".xp,.row");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  items.forEach((item) => observer.observe(item));
})();

// Pointer-steered SVG satellite sensor and ground footprint.
(() => {
  const visual = document.getElementById("orbitalVisual");
  if (!visual) return;
  const beam = document.getElementById("fovBeam");
  const left = document.getElementById("fovLeft");
  const right = document.getElementById("fovRight");
  const center = document.getElementById("fovCenter");
  const footprint = document.getElementById("groundFootprintGroup");
  const satellite = document.getElementById("satelliteModel");
  const readout = document.getElementById("sensorReadout");
  const crosshair = document.querySelector(".visual-crosshair");
  if (!beam || !left || !right || !footprint || !satellite) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pointer = { x: 0, y: 0 };
  let target = { x: 0, y: 0 };
  let frame = 0;
  let tick = 0;
  let last = 0;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function render(now) {
    if (!last) last = now;
    const delta = Math.min(40, now - last);
    last = now;
    tick += delta * (reducedMotion ? 0 : 0.00022);
    if (reducedMotion) {
      pointer.x = target.x;
      pointer.y = target.y;
    } else {
      pointer.x += (target.x - pointer.x) * 0.075;
      pointer.y += (target.y - pointer.y) * 0.075;
    }
    const sx = 430 + Math.sin(tick) * 17 + pointer.x * 38;
    const sy = 168 + Math.cos(tick * 0.72) * 8 + pointer.y * 17;
    let tx = 683 + pointer.x * 112 + Math.sin(tick * 0.6) * 11;
    let ty = 324 + pointer.y * 62 + Math.cos(tick * 0.5) * 6;
    const dx = tx - 700, dy = ty - 435;
    const distance = Math.sqrt(dx * dx + dy * dy), maxRadius = 220;
    if (distance > maxRadius) {
      tx = 700 + dx / distance * maxRadius;
      ty = 435 + dy / distance * maxRadius;
    }
    const halfWidth = 74 + Math.abs(pointer.x) * 10;
    const fanTop = sy + 22, fanBottom = ty, lx = tx - halfWidth, rx = tx + halfWidth;
    beam.setAttribute("d", "M" + sx + " " + fanTop + " L" + lx + " " + fanBottom + " L" + rx + " " + fanBottom + " Z");
    left.setAttribute("d", "M" + sx + " " + fanTop + " L" + lx + " " + fanBottom);
    right.setAttribute("d", "M" + sx + " " + fanTop + " L" + rx + " " + fanBottom);
    if (center) center.setAttribute("d", "M" + sx + " " + fanTop + " L" + tx + " " + fanBottom);
    footprint.setAttribute("transform", "translate(" + tx + " " + ty + ") rotate(" + (pointer.x * 5) + ")");
    satellite.setAttribute("transform", "translate(" + sx + " " + sy + ") rotate(" + (-10 + pointer.x * 10) + ")");
    if (readout) readout.textContent = "FOV " + (20 + Math.round((pointer.x + 1) * 2)) + "° · FOOTPRINT ACTIVE";
    if (crosshair) crosshair.style.transform = "translate(calc(-50% + " + (pointer.x * 16) + "px), calc(-50% + " + (pointer.y * 16) + "px))";
    if (!document.hidden && !reducedMotion) frame = requestAnimationFrame(render);
  }

  function onMove(event) {
    const rect = visual.getBoundingClientRect();
    target.x = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    target.y = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
  }
  const reset = () => { target.x = 0; target.y = 0; };
  visual.addEventListener("pointermove", (event) => {
    onMove(event);
    if (reducedMotion) render(performance.now());
  });
  visual.addEventListener("pointerleave", () => {
    reset();
    if (reducedMotion) render(performance.now());
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else if (!reducedMotion) { last = 0; frame = requestAnimationFrame(render); }
  });
  if (reducedMotion) render(0);
  else frame = requestAnimationFrame(render);
})();
