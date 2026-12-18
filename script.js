// Theme switcher: preserve the navy top bar in both themes.
(() => {
  const button = document.getElementById("themeToggle");
  const root = document.documentElement;
  if (!button) return;
  const apply = (theme) => {
    root.dataset.theme = theme;
    const isDay = theme === "day";
    button.setAttribute("aria-pressed", String(isDay));
    button.setAttribute("aria-label", isDay ? "Switch to night mode" : "Switch to day mode");
    const icon = button.querySelector(".theme-icon");
    if (icon) icon.textContent = isDay ? "☾" : "☼";
    try { localStorage.setItem("seoyoon-portfolio-theme", theme); } catch (error) {}
  };
  apply(root.dataset.theme === "day" ? "day" : "night");
  button.addEventListener("click", () => apply(root.dataset.theme === "day" ? "night" : "day"));
})();

// Pointer movement steers the satellite sensor and moves the raster footprint.
(() => {
  const hero = document.querySelector(".hero");
  if (!hero || !window.matchMedia("(pointer:fine)").matches) return;
  const beam = document.getElementById("fovBeam");
  const left = document.getElementById("fovLeft");
  const right = document.getElementById("fovRight");
  const spot = document.getElementById("groundFootprint");
  const satellite = document.getElementById("satelliteModel");
  const readout = document.getElementById("heroCoordinates");
  const scan = document.getElementById("footprintScan");
  const clip = document.getElementById("footprintClipShape");
  const crosshair = document.querySelector(".hero-crosshair");
  if (!beam || !left || !right || !spot || !satellite) return;

  let frame = 0;
  let current = { x: 0.5, y: 0.5 };
  const reset = () => update(0.5, 0.5);

  function update(x, y) {
    current.x = Math.max(0, Math.min(1, x));
    current.y = Math.max(0, Math.min(1, y));
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const px = current.x, py = current.y;
      const cx = 510 + px * 155;
      const cy = 265 + py * 125;
      const sx = 350 + (px - 0.5) * 34;
      const sy = 170 + (py - 0.5) * 18;
      const lx = cx - 78, rx = cx + 78, fy = cy + 55;
      beam.setAttribute("d", `M${sx} ${sy} L${lx} ${fy} L${rx} ${fy} Z`);
      left.setAttribute("d", `M${sx} ${sy}L${lx} ${fy}`);
      right.setAttribute("d", `M${sx} ${sy}L${rx} ${fy}`);
      spot.setAttribute("cx", cx);
      spot.setAttribute("cy", fy);
      if (clip) { clip.setAttribute("cx", cx); clip.setAttribute("cy", fy); }
      if (scan) scan.setAttribute("transform", `translate(${cx} ${fy})`);
      satellite.setAttribute("transform", `translate(${sx} ${sy}) rotate(${(px - 0.5) * 16})`);
      if (readout) readout.textContent = `FOV ${Math.round(18 + px * 12)}° · ${Math.round(40 + py * 35)}° N`;
      if (crosshair) crosshair.style.transform = `translate(calc(-50% + ${(px - 0.5) * 24}px), calc(-50% + ${(py - 0.5) * 24}px))`;
    });
  }

  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    update((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
  hero.addEventListener("pointerleave", reset);
  reset();
})();
