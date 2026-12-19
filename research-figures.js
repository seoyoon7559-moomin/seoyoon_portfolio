// Compare saved research figures. All controls also work with the keyboard.
document.querySelectorAll('[data-comparison]').forEach(panel => {
  const slider = panel.querySelector('input[type=range]');
  const buttons = panel.querySelectorAll('[data-x]');
  function sync() {
    panel.style.setProperty('--split', slider.value + '%');
    const plane = panel.querySelector('.planes');
    if (plane) plane.style.setProperty('--x', slider.value + '%');
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.x === slider.value)));
    slider.setAttribute('aria-valuetext', panel.dataset.left + ' ' + slider.value + '%, ' + panel.dataset.right + ' ' + (100-slider.value) + '%');
  }
  buttons.forEach(button => button.addEventListener('click', () => {slider.value = button.dataset.x; sync()}));
  slider.addEventListener('input', sync);
  sync();
});