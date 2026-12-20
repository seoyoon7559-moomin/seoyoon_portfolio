const viewer = document.createElement('dialog');
viewer.className = 'viewer';
viewer.setAttribute('aria-label','이미지 확대 보기');
viewer.innerHTML = '<button type="button">닫기 ×</button><img alt="">';
document.body.append(viewer);
const photo = viewer.querySelector('img');
viewer.onclick = e => {
  if(e.target === photo) photo.classList.toggle('full');
  else viewer.close();
};
document.querySelectorAll('.case figure img').forEach(img => {
  img.tabIndex = 0;
  img.setAttribute('role','button');
  img.setAttribute('aria-label',img.alt+' 확대');
  img.onclick = () => {
    photo.className = '';
    photo.src = img.src;
    photo.alt = img.alt;
    viewer.showModal();
    viewer.scrollTo(0,0);
  };
  img.onkeydown = e => {
    if(e.key === 'Enter' || e.key === ' '){e.preventDefault(); img.click();}
  };
});

// Reuse the page-specific anchor so direct visits also return to the matching card.
(() => {
 const nav=document.querySelector('body > nav');
 const list=nav?.querySelector('a[href^="index.html#work-"]');
 if (!list) return;
 const prev=document.querySelector('.pager a:first-child');
 nav.classList.add('case-links');
 list.classList.add('case-list');
 list.textContent='← 프로젝트 목록';
 nav.prepend(list);
 if(prev?.querySelector('small')){
   prev.href=list.getAttribute('href');
   prev.textContent='← 프로젝트 목록';
 }
 const titles={'xycar.html':'Xycar 횡단보도 인식 및 갈림길 주행 제어','bean-inspection.html':'YOLO 기반 생두 결점 탐지 및 선별 공정 개선'};
 document.querySelectorAll('.pager a').forEach(link=>{
   const title=titles[link.getAttribute('href')];
   const label=link.querySelector('small');
   if(title && label)link.replaceChildren(label,document.createTextNode(title));
 });
 const css=document.createElement('style');
 css.textContent=`
 body > nav.case-links{justify-content:space-between;gap:12px}
 nav.case-links a.case-list{display:inline-flex;align-items:center;justify-content:center;min-height:44px;white-space:nowrap;padding:8px 14px;border-radius:24px;border:1px solid var(--line-strong);background:var(--bg-raise);color:var(--text);font:600 14px var(--font-body)}
 nav.case-links a.case-list:is(:hover,:focus-visible){color:var(--accent);border-color:var(--accent)}
 nav.case-links a:last-child{margin-left:auto}
 @media(min-width:1340px){nav.case-links .case-list{position:fixed;left:clamp(14px,calc(25vw - 312px),56px);top:48%;z-index:4}}
 @media(max-width:1339px){body:has(nav.case-links){overflow-x:clip}body > nav.case-links{position:sticky;top:0;z-index:4;background:var(--bg);padding:10px 0}}
 `;
 document.head.appendChild(css);
})();
