/* Текст справочных страниц и главного меню доступен с клавиатуры:
   Tab и Shift+Tab проходят по заголовкам, абзацам, пунктам и строкам таблиц.
   Строка таблицы читается как единый текст: «Здоровье 25», а не просто «строка». */

(function () {
  function rowText(tr) {
    var parts = [];
    for (var i = 0; i < tr.children.length; i++) {
      var text = (tr.children[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (text) parts.push(text);
    }
    return parts.join(', ');
  }

  function makeCellReadable(tr) {
    if (!tr.children.length) return;
    for (var i = 0; i < tr.children.length; i++) {
      if (tr.children[i].hasAttribute('tabindex')) tr.children[i].removeAttribute('tabindex');
    }
    var cell = tr.children[0];
    cell.setAttribute('tabindex', '0');
    cell.setAttribute('aria-label', rowText(tr));
  }

  function enhance(root) {
    if (!root) return;

    var selector = 'h1, h2, h3, h4, p, li, caption, summary';
    var nodes = root.querySelectorAll(selector);

    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.hasAttribute('tabindex')) continue;
      node.setAttribute('tabindex', '0');
    }

    /* строки таблиц: фокус на первую ячейку, диктор читает всю строку */
    var rows = root.querySelectorAll('tbody tr');
    for (var r = 0; r < rows.length; r++) {
      if (rows[r].hasAttribute('tabindex')) rows[r].removeAttribute('tabindex');
      makeCellReadable(rows[r]);
    }

    /* ссылки тоже читаются при фокусе */
    var links = root.querySelectorAll('a');
    for (var l = 0; l < links.length; l++) {
      if (!links[l].hasAttribute('tabindex')) links[l].setAttribute('tabindex', '0');
    }
  }

  function run() {
    var roots = document.querySelectorAll('.pages, #start, #help, .pages-links');
    for (var i = 0; i < roots.length; i++) enhance(roots[i]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
