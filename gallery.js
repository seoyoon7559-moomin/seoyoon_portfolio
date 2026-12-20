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

// Keep the project sequence in the existing footer as the single source of truth.
(() => {
 const nav=document.querySelector('body > nav');
 const prev=document.querySelector('.pager a:first-child');
 if(!nav || !prev || !prev.querySelector('small')) return;
 const a=document.createElement('a');
 const title=prev.textContent.replace('← PREVIOUS','').trim();
 a.href=prev.getAttribute('href');
 a.textContent='← 이전 프로젝트';
 a.className='case-previous';
 a.title=title;
 a.setAttribute('aria-label','이전 프로젝트 · '+title);
 nav.classList.add('case-links');
 nav.prepend(a);
 const list=nav.lastElementChild;
 list.textContent='프로젝트 목록';
 const css=document.createElement('style');
 css.textContent=`
 body > nav.case-links{justify-content:flex-start;gap:18px}
 nav.case-links a:first-child{display:inline-flex;align-items:center;justify-content:center;min-height:44px;white-space:nowrap;padding:8px 13px;border-radius:24px;border:1px solid var(--line-strong);background:var(--bg-raise);color:var(--text);font:600 14px var(--font-body)}
 nav.case-links a:first-child:is(:hover,:focus-visible){color:var(--accent);border-color:var(--accent)}
 nav.case-links a:nth-child(2){order:3;margin-left:auto}
 nav.case-links a:last-child{color:var(--text-dim)}
 @media(min-width:1340px){nav.case-links .case-previous{position:fixed;left:clamp(14px,calc(25vw - 312px),56px);top:48%;z-index:4}}
 @media(max-width:1339px){body:has(nav.case-links){overflow-x:clip}body > nav.case-links{position:sticky;top:0;z-index:4;background:var(--bg);padding:10px 0}}
 @media(max-width:540px){nav.case-links a:nth-child(2){display:none}body > nav.case-links{gap:10px}}
 `;
 document.head.appendChild(css);
})();
