(function () {
  var header = document.querySelector('.dr-header');
  if (!header) return;

  var toggle = header.querySelector('.dr-nav-toggle');
  var panel = header.querySelector('.dr-header-nav-panel');
  if (!toggle || !panel) return;

  toggle.addEventListener('click', function () {
    var isExpanded = toggle.getAttribute('aria-expanded') === 'true';
    var nextState = !isExpanded;
    toggle.setAttribute('aria-expanded', nextState ? 'true' : 'false');
    if (nextState) {
      panel.classList.add('is-open');
    } else {
      panel.classList.remove('is-open');
    }
  });
})();