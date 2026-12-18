// Theme switcher: day/night mode is persisted between visits.
(() => {
 const button=document.getElementById('themeToggle');
 if(!button)return;
 const root=document.documentElement, icon=button.querySelector('.theme-icon');
 const apply=theme=>{
  root.dataset.theme=theme;
  const day=theme==='day';
  button.setAttribute('aria-pressed',String(day));
  button.setAttribute('aria-label',day?'야간 모드로 전환':'주간 모드로 전환');
  if(icon)icon.textContent=day?'☾':'☼';
  try{localStorage.setItem('seoyoon-portfolio-theme',theme)}catch(e){}
 };
 let saved='night';
 try{saved=localStorage.getItem('seoyoon-portfolio-theme')||'night'}catch(e){}
 apply(saved);
 button.addEventListener('click',()=>apply(root.dataset.theme==='day'?'night':'day'));
})();

// Subtle sensor steering follows pointer movement.
(() => {
 const hero=document.getElementById('heroSpace');
 const beam=document.getElementById('fovBeam'),left=document.getElementById('fovLeft'),right=document.getElementById('fovRight');
 const spot=document.getElementById('groundFootprint'),sat=document.getElementById('satelliteModel');
 const readout=document.getElementById('heroCoordinates'),scan=document.getElementById('footprintScan'),clip=document.getElementById('footprintClipShape');
 if(!hero||!beam||!window.matchMedia('(pointer:fine)').matches)return;
 let frame=0;
 hero.addEventListener('pointermove',event=>{
  const rect=hero.getBoundingClientRect(),x=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)),y=Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   const cx=510+x*155,cy=265+y*125,sx=350+(x-.5)*34,sy=170+(y-.5)*18,lx=cx-78,rx=cx+78,fy=cy+55;
   beam.setAttribute('d',`M${sx} ${sy} L${lx} ${fy} L${rx} ${fy} Z`);
   left.setAttribute('d',`M${sx} ${sy}L${lx} ${fy}`);right.setAttribute('d',`M${sx} ${sy}L${rx} ${fy}`);
   spot.setAttribute('cx',cx);spot.setAttribute('cy',fy);
   if(clip){clip.setAttribute('cx',cx);clip.setAttribute('cy',fy)}
   if(scan)scan.setAttribute('transform',`translate(${cx} ${fy})`);
   sat.setAttribute('transform',`translate(${sx} ${sy}) rotate(${(x-.5)*16})`);
   if(readout)readout.textContent='FOV '+Math.round(18+x*12)+'° · '+Math.round(40+y*35)+'° N';
  });
 });
})();
