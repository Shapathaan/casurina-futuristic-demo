/* Lightweight WordPress/WooCommerce page interactions + custom lingerie cursor */
(function () {
  var toggle = document.getElementById('cf-menu-toggle');
  var drawer = document.getElementById('cf-mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
  }

  // Custom desktop lingerie cursor (exact PNG from assets/images/lingerie-cursor.png)
  if (
    typeof casurinaTheme === 'undefined' ||
    !casurinaTheme.cursorUrl ||
    !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  document.documentElement.classList.add('cf-has-cursor');
  var cursor = document.createElement('div');
  cursor.className = 'cf-lingerie-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  var img = document.createElement('img');
  img.src = casurinaTheme.cursorUrl;
  img.alt = '';
  img.draggable = false;
  cursor.appendChild(img);
  document.body.appendChild(cursor);

  var tx = -100, ty = -100, cx = -100, cy = -100, raf = 0, visible = false;
  function tick() {
    var dx = tx - cx;
    var dy = ty - cy;
    cx += dx * 0.24;
    cy += dy * 0.24;
    cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = 0;
    }
  }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    if (!visible) { cx = tx; cy = ty; visible = true; }
    var overInput = !!(e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]'));
    var overClick = !overInput && !!(e.target && e.target.closest && e.target.closest('a,button,[role="button"],summary'));
    cursor.classList.toggle('is-visible', visible && !overInput);
    cursor.classList.toggle('is-hover', overClick);
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener('pointerleave', function () {
    visible = false;
    cursor.classList.remove('is-visible');
  });
})();
