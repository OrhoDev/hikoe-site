(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function sync() {
    if (reduce.matches) {
      root.style.setProperty('--wall-opacity', '0.55');
      return;
    }
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    // Most of the fade happens across the first ~65% of scroll travel.
    var t = Math.min(1, window.scrollY / (max * 0.65));
    // Ease in: stay punchy near the top, then fall off.
    var eased = t * t * (3 - 2 * t);
    var opacity = 1 - eased * 0.94;
    root.style.setProperty('--wall-opacity', opacity.toFixed(3));
  }
  sync();
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  window.addEventListener('load', sync);
  if (reduce.addEventListener) reduce.addEventListener('change', sync);
})();
