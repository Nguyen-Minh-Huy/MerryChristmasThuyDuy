(() => {
  const openButton = document.querySelector('#open');
  const letter = document.querySelector('dialog[aria-labelledby]');
  const closeButton = document.querySelector('#close');
  const more = document.querySelector('#more');
  const note = document.querySelector('#note');
  const wish = document.querySelector('#wish');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const gallery = document.querySelector('#viewer');
  const photos = [...document.querySelectorAll('.photo')];
  const largePhoto = gallery.querySelector('img');
  let currentPhoto = 0;

  function viewPhoto(index) {
    currentPhoto = (index + photos.length) % photos.length;
    const photo = photos[currentPhoto].querySelector('img');
    largePhoto.src = photo.src;
    largePhoto.alt = photo.alt;
    gallery.classList.toggle('wink', currentPhoto === 1);
    document.querySelector('#photo-index').textContent =
      (currentPhoto + 1) + ' / ' + photos.length + '  ·  Chạm để đổi ảnh';
  }
  photos.forEach((button, index) => button.addEventListener('click', () => {
    viewPhoto(index);
    gallery.showModal();
  }));
  document.querySelector('#switch-photo').addEventListener('click', () => viewPhoto(currentPhoto + 1));
  document.querySelector('#hide-photo').addEventListener('click', () => gallery.close());
  gallery.addEventListener('click', event => {
    if (event.target === gallery) gallery.close();
  });
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      viewPhoto(currentPhoto + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  function burst(surface, x, y, count, hearts = false) {
    if (reduced.matches || !Element.prototype.animate) return;
    const fragment = document.createDocumentFragment();
    const box = surface.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const point = document.createElement('span');
      const heart = hearts && i % 3 === 0;
      point.className = 'spark' + (heart ? ' heart' : '');
      point.setAttribute('aria-hidden', 'true');
      point.textContent = heart ? '♥' : '✦';
      point.style.left = Math.max(2, Math.min(box.width - 25, x - box.left + surface.scrollLeft)) + 'px';
      point.style.top = Math.max(2, Math.min(box.height - 25, y - box.top + surface.scrollTop)) + 'px';
      point.style.fontSize = (10 + Math.random() * 14) + 'px';
      const a = i * 2.4, r = (count > 12 ? 150 : 62) * (0.45 + Math.random());
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r * 0.7 - r * 0.44;
      const motion = point.animate([
        {transform: 'translate(-50%,-50%) scale(.1)',opacity:0},
        {opacity:1,offset:.18},
        {transform: 'translate('+dx*.8+'px,'+dy+'px) rotate(15deg)',opacity:.95,offset:.60},
        {transform: 'translate('+dx+'px,'+(dy+42)+'px) rotate(-20deg) scale(.3)', opacity:0}
      ],{duration:780+Math.random()*630,easing:'ease-out',fill:'both'});
      motion.onfinish = () => point.remove();
      fragment.appendChild(point);
    }
    surface.appendChild(fragment);
  }
  const main = document.querySelector('main');
  main.addEventListener('pointerdown', e => {
    if (letter.open || e.target.closest('button') || !e.isPrimary) return;
    burst(main, e.clientX, e.clientY, 9);
  });
  openButton.addEventListener('click', () => {
    if (openButton.classList.contains('opening')) return;
    openButton.classList.add('opening');
    const box = openButton.querySelector('.present').getBoundingClientRect();
    burst(main, box.left + box.width/2, box.top + box.height*.52, 25, true);
    setTimeout(() => {
      letter.showModal();
      letter.scrollTop = 0;
      closeButton.focus({preventScroll:true});
    }, reduced.matches ? 0 : 840);
  });
  function setPage(showWish, focus = true) {
    note.hidden = showWish;
    wish.hidden = !showWish;
    const titleId = showWish ? 'wish-title' : 'salutation';
    letter.setAttribute('aria-labelledby', titleId);
    more.setAttribute('aria-expanded', String(showWish));
    more.querySelector('span').textContent = showWish ? 'Đọc lại thư' : 'À mà còn cái này nữa…';
    if (!focus) return;
    letter.scrollTop = 0;
    document.getElementById(titleId).focus({preventScroll:true});
    if (showWish) {
      const box = wish.querySelector('svg').getBoundingClientRect();
      burst(letter, box.left + box.width/2, box.top + box.height/2, 25, true);
    }
  }
  more.addEventListener('click', () => setPage(wish.hidden));
  closeButton.addEventListener('click', () => letter.close());
  letter.addEventListener('click', event => {
    if (event.target !== letter) return;
    const box = letter.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) letter.close();
  });
  letter.addEventListener('close', () => {
    setPage(false, false);
    openButton.classList.remove('opening');
    openButton.focus({preventScroll:true});
  });
})();
