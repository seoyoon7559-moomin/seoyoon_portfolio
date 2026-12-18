const progress=document.getElementById('progress');window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?window.scrollY/max*100:0)+'%'});const menuToggle=document.getElementById('menuToggle');const nav=document.getElementById('nav');menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false')}));document.querySelectorAll('.project-category').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.project-category').forEach(b=>b.classList.remove('active'));button.classList.add('active');const filter=button.dataset.filter;document.querySelectorAll('.project-card').forEach(card=>{card.classList.toggle('hidden',filter!=='all'&&!card.dataset.category.split(' ').includes(filter))});}));if(window.L&&document.getElementById('map')){const map=L.map('map',{scrollWheelZoom:false}).setView([37.5665,126.9780],5);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);L.circleMarker([37.5665,126.9780],{radius:7,color:'#8ce1d0',weight:2,fillColor:'#8ce1d0',fillOpacity:.8}).addTo(map).bindPopup('Seoul · Map exploration demo');L.circleMarker([38.0,128.0],{radius:5,color:'#c5ed9b',weight:2,fillColor:'#c5ed9b',fillOpacity:.8}).addTo(map).bindPopup('Reference point · Not a project result');}

// Persistent day/night mode. The control is intentionally icon-only and circular.
(() => {
 const button=document.getElementById('themeToggle'); if(!button)return;
 const root=document.documentElement, icon=button.querySelector('.theme-icon');
 const apply=theme=>{root.dataset.theme=theme;const day=theme==='day';button.setAttribute('aria-pressed',String(day));button.setAttribute('aria-label',day?'야간 모드로 전환':'주간 모드로 전환');icon.textContent=day?'☾':'☼';try{localStorage.setItem('seoyoon-portfolio-theme',theme)}catch(e){}};
 let saved='night';try{saved=localStorage.getItem('seoyoon-portfolio-theme')||'night'}catch(e){}apply(saved);
 button.addEventListener('click',()=>apply(root.dataset.theme==='day'?'night':'day'));
})();

// Pointer-guided sensor: move the satellite camera's field of view across the globe.
(() => {
 const hero=document.getElementById('heroSpace'), beam=document.getElementById('fovBeam'), left=document.getElementById('fovLeft'), right=document.getElementById('fovRight'), spot=document.getElementById('groundFootprint'), rig=document.getElementById('fovRig'), sat=document.getElementById('satelliteModel'), readout=document.getElementById('heroCoordinates'), scan=document.getElementById('footprintScan'), clip=document.getElementById('footprintClipShape');
 if(!hero||!beam||!window.matchMedia('(pointer:fine)').matches)return;
 let raf=0,px=0,py=0;
 hero.addEventListener('pointermove',e=>{
  const r=hero.getBoundingClientRect();px=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));py=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
  cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
   const cx=510+px*155, cy=265+py*125, sx=350+(px-.5)*34, sy=170+(py-.5)*18;
   const lx=cx-78,rx=cx+78,fy=cy+55;
   beam.setAttribute('d',`M${sx} ${sy} L${lx} ${fy} L${rx} ${fy} Z`);
   left.setAttribute('d',`M${sx} ${sy}L${lx} ${fy}`);right.setAttribute('d',`M${sx} ${sy}L${rx} ${fy}`);
   spot.setAttribute('cx',cx);spot.setAttribute('cy',fy);if(clip){clip.setAttribute('cx',cx);clip.setAttribute('cy',fy)}if(scan)scan.setAttribute('transform',`translate(${cx} ${fy})`);rig.style.opacity='.98';
   sat.setAttribute('transform',`translate(${sx} ${sy}) rotate(${(px-.5)*16})`);
   if(readout)readout.textContent='FOV '+Math.round(18+px*12)+'° · '+Math.round(40+py*35)+'° N';
  });
 });
 hero.addEventListener('pointerleave',()=>{beam.style.opacity='.7';if(readout)readout.textContent='FIELD OF VIEW · ACTIVE'});
})();
// Subtle orbital parallax follows pointer position on desktop.
(() => {
  const hero = document.getElementById('heroSpace');
  if (!hero || !window.matchMedia('(pointer:fine)').matches) return;
  let frame = 0;
  hero.parentElement.addEventListener('pointermove', (event) => {
    const rect = hero.parentElement.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      hero.style.setProperty('--pointer-x', (x * 18).toFixed(1) + 'px');
      hero.style.setProperty('--pointer-y', (y * 14).toFixed(1) + 'px');
    });
  });
})();

// Reveal content progressively as each section enters the viewport.
(() => {
  const targets = document.querySelectorAll('.section-heading,.work-card,.project-card,.study-card,.cap-card,.story-copy,.story-media,.story-path,.profile-panel');
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: .10, rootMargin: '0px 0px -35px 0px'});
  targets.forEach((el, index) => {
    el.classList.add('reveal-on-scroll');
    el.style.setProperty('--reveal-delay', Math.min(index % 4, 3) * 75 + 'ms');
    observer.observe(el);
  });
})();
