// Timeline page: buttons that show one topic at a time. Without JavaScript the whole timeline simply shows.
(function () {
  var items = [].slice.call(document.querySelectorAll('.events-list.line > li'));
  var nav = document.querySelector('nav.jump');
  if (!items.length || !nav) return;
  var topics = items.map(function (li) { return li.getAttribute('data-topic'); }).filter(function (t, i, all) { return all.indexOf(t) === i; }).sort();
  var bar = document.createElement('div'), count = document.createElement('p'), buttons = [];
  bar.className = 'filters'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Show one topic');
  count.className = 'text'; count.setAttribute('role', 'status');
  function show(topic) {
    var shown = 0;
    items.forEach(function (li) { li.hidden = topic !== 'All' && li.getAttribute('data-topic') !== topic; if (!li.hidden) shown++; });
    [].forEach.call(document.querySelectorAll('.events-list.line'), function (ul) {
      var empty = !ul.querySelector('li:not([hidden])'), section = ul.closest('section'), link = nav.querySelector('a[href="#' + section.id + '"]');
      section.hidden = empty; if (link) link.hidden = empty;
    });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === topic)); });
    count.textContent = topic === 'All' ? 'Showing all ' + shown + ' entries.' : 'Showing ' + shown + (shown === 1 ? ' entry' : ' entries') + ' for ' + topic + '.';
  }
  ['All'].concat(topics).forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = t; b.addEventListener('click', function () { show(t); });
    buttons.push(b); bar.appendChild(b);
  });
  nav.parentNode.insertBefore(bar, nav); nav.parentNode.insertBefore(count, nav);
  show('All');
})();
