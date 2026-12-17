(function () {
  var hero = document.querySelector('.hero');
  var bars = document.querySelector('.bars');
  if (!hero || !bars) return;
  function sync() {
    // Beams start at the hero floor and fade out down the page — no scaled webp.
    var bottom = hero.offsetTop + hero.clientHeight;
    bars.style.top = Math.max(0, bottom - 48) + 'px';
    var fade = window.matchMedia('(max-width: 900px)').matches ? 900 : 1200;
    var mask = [
      'linear-gradient(to bottom',
      'rgba(0,0,0,0) 0',
      'rgba(0,0,0,0.55) 48px',
      'rgba(0,0,0,0.9) 110px',
      'rgba(0,0,0,0.75) ' + (fade * 0.45).toFixed(0) + 'px',
      'rgba(0,0,0,0.35) ' + (fade * 0.72).toFixed(0) + 'px',
      'rgba(0,0,0,0) ' + fade + 'px)'
    ].join(', ');
    bars.style.webkitMaskImage = mask;
    bars.style.maskImage = mask;
  }
  sync();
  window.addEventListener('resize', sync);
  window.addEventListener('load', sync);
})();
