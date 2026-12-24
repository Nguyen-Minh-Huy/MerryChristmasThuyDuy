const openButton = document.querySelector('#open');
const letter = document.querySelector('dialog');
const closeButton = document.querySelector('#close');
openButton.addEventListener('click', () => {
  if (openButton.classList.contains('opening')) return;
  openButton.classList.add('opening');
  setTimeout(() => {
    letter.showModal();
    letter.scrollTop = 0;
    closeButton.focus({preventScroll:true});
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 440);
});
closeButton.addEventListener('click', () => letter.close());
letter.addEventListener('click', event => {
  const box = letter.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) letter.close();
});
letter.addEventListener('close', () => {
  openButton.classList.remove('opening');
  openButton.focus({preventScroll:true});
});
