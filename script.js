// Theme toggle. The navy header is kept unchanged in both themes.
(() => {
  const root = document.documentElement;
  const button = document.getElementById("themeToggle");
  if (!button) return;
  const apply = (theme) => {
    root.dataset.theme = theme;
    const day = theme === "day";
    button.setAttribute("aria-label", day ? "Switch to night mode" : "Switch to day mode");
    button.setAttribute("aria-pressed", String(day));
    try { localStorage.setItem("seoyoon-portfolio-theme", theme); } catch (error) {}
  };
  apply(root.dataset.theme === "day" ? "day" : "night");
  button.addEventListener("click", () => apply(root.dataset.theme === "day" ? "night" : "day"));
})();

// Mobile navigation.
(() => {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("siteNav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    });
  });
})();

// Scroll progress indicator.
(() => {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;
  let raf = 0;
  const update = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      bar.style.width = (Math.max(0, Math.min(1, progress)) * 100) + "%";
    });
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

// Project filters.
(() => {
  const buttons = Array.from(document.querySelectorAll(".filter-button"));
  const cards = Array.from(document.querySelectorAll(".project-card"));
  if (!buttons.length || !cards.length) return;
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((item) => item.classList.toggle("active", item === button));
      const filter = button.dataset.filter;
      cards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/);
        card.classList.toggle("hidden", filter !== "all" && !categories.includes(filter));
      });
    });
  });
})();

// Pointer-steered SVG satellite sensor: the artwork scales with its viewBox, not its pixel size.
(() => {
  const hero = document.querySelector(".hero");
  const visual = document.getElementById("orbitalVisual");
  if (!hero || !visual) return;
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
    if (reducedMotion) { pointer.x = target.x; pointer.y = target.y; }
    else {
      pointer.x += (target.x - pointer.x) * 0.075;
      pointer.y += (target.y - pointer.y) * 0.075;
    }

    const sx = 430 + Math.sin(tick) * 17 + pointer.x * 38;
    const sy = 168 + Math.cos(tick * 0.72) * 8 + pointer.y * 17;
    let tx = 683 + pointer.x * 112 + Math.sin(tick * 0.6) * 11;
    let ty = 324 + pointer.y * 62 + Math.cos(tick * 0.5) * 6;

    // Keep the footprint within the visible Earth disk.
    const dx = tx - 700;
    const dy = ty - 435;
    const maxRadius = 220;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > maxRadius) {
      tx = 700 + dx / distance * maxRadius;
      ty = 435 + dy / distance * maxRadius;
    }

    const halfWidth = 74 + Math.abs(pointer.x) * 10;
    const fanTop = sy + 22;
    const fanBottom = ty;
    const lx = tx - halfWidth;
    const rx = tx + halfWidth;
    beam.setAttribute("d", "M" + sx + " " + fanTop + " L" + lx + " " + fanBottom + " L" + rx + " " + fanBottom + " Z");
    left.setAttribute("d", "M" + sx + " " + fanTop + " L" + lx + " " + fanBottom);
    right.setAttribute("d", "M" + sx + " " + fanTop + " L" + rx + " " + fanBottom);
    if (center) center.setAttribute("d", "M" + sx + " " + fanTop + " L" + tx + " " + fanBottom);
    footprint.setAttribute("transform", "translate(" + tx + " " + ty + ") rotate(" + (pointer.x * 5) + ")");
    satellite.setAttribute("transform", "translate(" + sx + " " + sy + ") rotate(" + (-10 + pointer.x * 10) + ")");
    if (readout) {
      readout.textContent = "FOV " + (20 + Math.round((pointer.x + 1) * 2)) + "° · FOOTPRINT ACTIVE";
    }
    if (crosshair) {
      crosshair.style.transform = "translate(calc(-50% + " + (pointer.x * 16) + "px), calc(-50% + " + (pointer.y * 16) + "px))";
    }

    if (!document.hidden && !reducedMotion) frame = requestAnimationFrame(render);
  }

  function onMove(event) {
    const rect = visual.getBoundingClientRect();
    target.x = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    target.y = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
  }
  function reset() { target.x = 0; target.y = 0; }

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

