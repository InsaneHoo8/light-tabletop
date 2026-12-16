/* Клавиатурное чтение текста: Tab и Shift+Tab переходят по элементам
   и зачитывают их содержимое через живую область объявлений. */

(function () {
  var announceTimer = null;

  function clean(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
  }

  function isVisible(el) {
    if (!el || el.disabled) return false;
    if (el.closest && el.closest('[hidden]')) return false;

    /* содержимое закрытого details недоступно, кроме его summary */
    var det = el.closest ? el.closest('details') : null;
    while (det) {
      if (!det.open) {
        var sum = det.querySelector(':scope > summary');
        if (el !== sum) return false;
      }
      det = det.parentElement ? det.parentElement.closest('details') : null;
    }

    var rects = el.getClientRects();
    return rects.length > 0;
  }

  function speak(el) {
    var ann = document.getElementById('announce');
    if (!ann) return;
    var text = el.getAttribute('aria-label') || clean(el.textContent);
    if (!text) return;

    ann.textContent = '';
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () {
      ann.textContent = text;
    }, 40);
  }

  function collect() {
    var selector = 'a[href], button, summary, input, select, textarea, [tabindex="0"]';
    var all = document.querySelectorAll(selector);
    var list = [];
    for (var i = 0; i < all.length; i++) {
      if (list.indexOf(all[i]) >= 0) continue;
      if (isVisible(all[i])) list.push(all[i]);
    }
    return list;
  }

  function isNativeControl(el) {
    var tag = el.tagName;
    return tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'SUMMARY';
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;

    var list = collect();
    if (!list.length) return;

    e.preventDefault();

    var current = list.indexOf(document.activeElement);
    var dir = e.shiftKey ? -1 : 1;
    var next;
    if (current < 0) next = dir > 0 ? 0 : list.length - 1;
    else next = (current + dir + list.length) % list.length;

    var el = list[next];

    /* если элемент не принимает фокус, идём дальше по кругу */
    for (var tries = 0; tries < list.length; tries++) {
      el.focus({ preventScroll: false });
      if (document.activeElement === el) break;
      next = (next + dir + list.length) % list.length;
      el = list[next];
    }

    /* для обычного текста озвучиваем через живую область, для кнопок и ссылок
       хватает самого фокуса, но подстрахуемся только текстом */
    /* озвучиваем сами: так текст читается надёжнее, чем одним фокусом */
    if (el.tagName !== 'INPUT' && el.tagName !== 'SELECT' && el.tagName !== 'TEXTAREA') speak(el);
  });

  /* ---------- подготовка страниц ---------- */
  function enhance(root) {
    if (!root) return;

    var selector = 'h1, h2, h3, h4, p, li, caption, summary';
    var nodes = root.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.hasAttribute('tabindex')) continue;
      node.setAttribute('tabindex', '0');
    }

    var rows = root.querySelectorAll('tbody tr');
    for (var r = 0; r < rows.length; r++) {
      var tr = rows[r];
      if (tr.hasAttribute('tabindex')) tr.removeAttribute('tabindex');
      if (!tr.children.length) continue;
      var parts = [];
      for (var c = 0; c < tr.children.length; c++) {
        var text = clean(tr.children[c].textContent);
        if (text) parts.push(text);
      }
      var cell = tr.children[0];
      cell.setAttribute('tabindex', '0');
      cell.setAttribute('aria-label', parts.join(', '));
    }
  }

  function run() {
    var roots = document.querySelectorAll('.pages, #start, #help, .pages-links, #game');
    for (var i = 0; i < roots.length; i++) enhance(roots[i]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
