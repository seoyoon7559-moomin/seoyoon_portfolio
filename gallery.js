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
 function setBackIcon(link){
   link.setAttribute('aria-label','프로젝트 목록으로 돌아가기');
   link.classList.add('case-back');
   link.innerHTML='<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 4.5 8 12l7.5 7.5"/></svg>';
 }
 setBackIcon(list);
 nav.prepend(list);
 if(prev?.querySelector('small')){
   prev.href=list.getAttribute('href');
   setBackIcon(prev);
 }
 const titles={'xycar.html':'컴퓨터 비전 기반 자율주행 로봇 설계','bean-inspection.html':'YOLO 기반 생두 결점 탐지 및 선별 공정 개선'};
 document.querySelectorAll('.pager a').forEach(link=>{
   const title=titles[link.getAttribute('href')];
   const label=link.querySelector('small');
   if(title && label)link.replaceChildren(label,document.createTextNode(title));
 });
 const css=document.createElement('style');
 css.textContent=`
 body > nav.case-links{justify-content:space-between;gap:12px}
 nav.case-links a.case-back,.pager a.case-back{display:inline-flex;align-items:center;justify-content:center;align-self:center;justify-self:start;width:44px;height:44px;min-width:44px;padding:0;border:none;background:none;box-shadow:none;color:var(--text);opacity:.72;text-decoration:none;transition:opacity .18s ease}
 a.case-back svg{transition:transform .2s ease}
 a.case-back:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:10px;opacity:1}
 @media(hover:hover){nav.case-links a.case-back:hover,.pager a.case-back:hover{opacity:1}}
 @media(hover:hover) and (prefers-reduced-motion:no-preference){a.case-back:hover svg{transform:translateX(-3px)}}
  nav.case-links a:last-child{margin-left:auto}
 @media(min-width:1340px){nav.case-links .case-list{position:fixed;left:clamp(14px,calc(25vw - 312px),56px);top:48%;z-index:4}}
 @media(max-width:1339px){body:has(nav.case-links){overflow-x:clip}body > nav.case-links{position:sticky;top:0;z-index:4;background:var(--bg);padding:10px 0}}
 `;
 document.head.appendChild(css);
})();

/* Keep measurements and short technical terms together in prose. */
(() => {
 const wrap = value=>value.replace(/(\d) (FPS|km|m|ms|cm|dB|GB|MB|초|분|시간|픽셀|장|건|개|쌍)(?![a-zA-Z])/g,'$1\u00a0$2').replace(/(\d+%?) → (?=\d)/g,'$1\u00a0→\u00a0').replace(/(\d+) × (\d+)/g,'$1\u00a0×\u00a0$2').replace(/ · /g,'\u00a0· ').replace(/\b(Edge Device|Geometric Vision|AI Development|Skip Connections|Top-5 Error|Remote Sensing|Deep Learning|Machine Learning|MobileNet V3|Image Classification|Multi-Scale|Object Context)\b/g,x=>x.replace(/ /g,'\u00a0')).replace(/\b(U-Net|Top-5|Multi-Scale|Overlap-Tile|Encoder-Decoder)\b/g,x=>x.replace(/-/g,'\u2011'));
 document.querySelectorAll('.case :is(h1,h2,h3,p,dd,li,td,figcaption,.pager a)').forEach(el=>{
   for(const node of el.childNodes){
     if(node.nodeType!==Node.TEXT_NODE) continue;
     const next=wrap(node.data);
     if(next!==node.data) node.data=next;
   }
 });
})();
