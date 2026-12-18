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
