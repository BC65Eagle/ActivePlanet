// The Topics drop-down in the header: opens on hover with a mouse, and by tap, click or keyboard everywhere
(function () {
  var item = document.querySelector('.topics');
  if (!item) return;
  var button = item.querySelector('button'), byHover = false, timer;
  function set(open) { clearTimeout(timer); item.classList.toggle('open', open); button.setAttribute('aria-expanded', String(open)); if (!open) byHover = false; }
  function isOpen() { return item.classList.contains('open'); }
  item.classList.add('ready');
  // A click just after hovering keeps the menu open instead of shutting it
  button.addEventListener('click', function () { if (byHover) { byHover = false; clearTimeout(timer); } else set(!isOpen()); });
  item.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(timer); if (!isOpen()) { set(true); byHover = true; } });
  item.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') timer = setTimeout(set, 250, false); });
  item.addEventListener('focusout', function (e) { if (e.relatedTarget && !item.contains(e.relatedTarget)) set(false); });
  document.addEventListener('pointerdown', function (e) { if (!item.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { if (item.contains(document.activeElement)) button.focus(); set(false); } });
})();
