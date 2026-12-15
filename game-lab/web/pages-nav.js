/* Делает текст справочных страниц доступным с клавиатуры:
   Tab и Shift+Tab проходят по заголовкам, абзацам, пунктам и строкам таблиц,
   чтобы экранный диктор читал их так же, как при наведении мыши. */

(function () {
  function enhance() {
    var root = document.querySelector('.pages');
    if (!root) return;

    var selector = 'h1, h2, h3, h4, p, li, caption, tbody tr, summary';
    var nodes = root.querySelectorAll(selector);

    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];

      /* вложенные пункты внутри уже доступного элемента не дублируем */
      if (node.tagName === 'LI' && node.parentNode && node.parentNode.closest('details') &&
          node.closest('summary')) continue;

      if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '0');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhance);
  } else {
    enhance();
  }
})();
