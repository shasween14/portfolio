/* Shared behaviour for both pages (index.html, freelance.html): footer year, screenshot carousels, lightbox. */
(function () {
  'use strict';

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---- Lightbox: one viewer shared by every carousel ---- */
  var lb = el('div', 'lb', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Screenshot viewer' });
  lb.hidden = true;
  lb.innerHTML =
    '<div class="lb-bar"><div class="lb-cap"></div><div class="lb-tools">' +
    '<a class="lb-btn" target="_blank" rel="noopener">Open full size ↗</a>' +
    '<button class="lb-btn lb-close" type="button">Close ✕</button></div></div>' +
    '<div class="lb-stage"><button class="lb-nav" type="button" aria-label="Previous screenshot">‹</button>' +
    '<img alt=""><button class="lb-nav" type="button" aria-label="Next screenshot">›</button></div>';
  document.body.appendChild(lb);

  var lbCap = lb.querySelector('.lb-cap'),
      lbFull = lb.querySelector('a'),
      lbImg = lb.querySelector('img'),
      lbClose = lb.querySelector('.lb-close'),
      lbPrev = lb.querySelectorAll('.lb-nav')[0],
      lbNext = lb.querySelectorAll('.lb-nav')[1],
      group = [], title = '', at = 0, opener = null;

  function show(n) {
    at = n;
    var img = group[n], src = img.dataset.full || img.src;
    lbImg.src = src;
    lbImg.alt = img.alt;
    lbFull.href = src;
    lbCap.textContent = title + ' — ' + img.dataset.cap + ' (' + (n + 1) + ' of ' + group.length + ')';
    lbPrev.disabled = n === 0;
    lbNext.disabled = n === group.length - 1;
  }
  function openLightbox(imgs, n, name, from) {
    group = imgs; title = name; opener = from;
    show(n);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  lbPrev.addEventListener('click', function () { if (at > 0) show(at - 1); });
  lbNext.addEventListener('click', function () { if (at < group.length - 1) show(at + 1); });
  lbClose.addEventListener('click', closeLightbox);
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-stage')) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft' && at > 0) show(at - 1);
    else if (e.key === 'ArrowRight' && at < group.length - 1) show(at + 1);
  });

  /* ---- Carousels: <figure class="shots" data-proj="Name"> holding plain <img data-full data-cap> ---- */
  document.querySelectorAll('.shots').forEach(function (shots) {
    var imgs = Array.prototype.slice.call(shots.querySelectorAll('img'));
    if (!imgs.length) return;

    var i = 0,
        carousel = el('div', 'carousel'),
        bar = el('div', 'cr-bar'),
        cap = el('span', 'cr-cap'),
        dots = el('span', 'cr-dots'),
        count = el('span', 'cr-count');

    var frames = imgs.map(function (img, n) {
      var b = el('button', 'frame', { type: 'button' });
      b.appendChild(img);
      b.addEventListener('click', function () { openLightbox(imgs, n, shots.dataset.proj, b); });
      carousel.appendChild(b);
      return b;
    });

    function paint() {
      frames.forEach(function (f, n) { f.classList.toggle('on', n === i); });
      Array.prototype.forEach.call(dots.children, function (d, n) { d.classList.toggle('on', n === i); });
      cap.textContent = imgs[i].dataset.cap;
      count.textContent = (i + 1) + ' / ' + imgs.length;
    }
    function go(n) {
      i = (n + imgs.length) % imgs.length;
      paint();
      new Image().src = imgs[(i + 1) % imgs.length].src; // warm the next one
    }

    if (imgs.length > 1) {
      var prev = el('button', 'cr-nav cr-prev', { type: 'button', 'aria-label': 'Previous screenshot' });
      var next = el('button', 'cr-nav cr-next', { type: 'button', 'aria-label': 'Next screenshot' });
      prev.textContent = '‹';
      next.textContent = '›';
      prev.addEventListener('click', function () { go(i - 1); });
      next.addEventListener('click', function () { go(i + 1); });
      carousel.appendChild(prev);
      carousel.appendChild(next);

      imgs.forEach(function (img, n) {
        var d = el('button', 'cr-dot', { type: 'button', 'aria-label': 'Screenshot ' + (n + 1) + ': ' + img.dataset.cap });
        d.addEventListener('click', function () { go(n); });
        dots.appendChild(d);
      });

      var x0 = null;
      carousel.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      carousel.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 45) go(dx < 0 ? i + 1 : i - 1);
      });
    }

    bar.appendChild(cap);
    bar.appendChild(dots);
    bar.appendChild(count);
    shots.textContent = '';
    shots.appendChild(carousel);
    shots.appendChild(bar);
    shots.classList.add('js');
    paint();
  });
})();
