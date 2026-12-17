(function () {
  var hero = document.querySelector('.hero');
  var bars = document.querySelector('.bars');
  if (!hero || !bars) return;
  var mobile = window.matchMedia('(max-width: 900px)');
  function sync() {
    var m = mobile.matches;
    var iw = m ? 900 : 1920;
    var ih = m ? 1300 : 760;
    var ext = m ? 3100 : 2260;
    var hw = hero.clientWidth;
    var hh = hero.clientHeight;
    var scale = Math.max(hw / iw, hh / ih);
    var dw = iw * scale;
    var dh = ih * scale;
    var ox = (hw - dw) / 2;
    var oy = (hh - dh) / 2;
    bars.style.backgroundImage = 'url("assets/' + (m ? 'hero-bg-mobile-ext' : 'hero-bg-ext') + '.webp?v=15")';
    bars.style.backgroundSize = dw.toFixed(1) + 'px ' + (ext * scale).toFixed(1) + 'px';
    bars.style.backgroundPosition = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px';

    // Keep beams sharp well past the hero edge (no cut at the section), then fade.
    var bottom = hero.offsetTop + hh;
    var hold = m ? 160 : 220;
    var fade = m ? 1000 : 1300;
    var start = bottom + hold;
    var mask = [
      'linear-gradient(to bottom',
      'rgba(0,0,0,1) 0',
      'rgba(0,0,0,1) ' + start + 'px',
      'rgba(0,0,0,0.78) ' + (start + fade * 0.18).toFixed(0) + 'px',
      'rgba(0,0,0,0.45) ' + (start + fade * 0.42).toFixed(0) + 'px',
      'rgba(0,0,0,0.18) ' + (start + fade * 0.7).toFixed(0) + 'px',
      'rgba(0,0,0,0) ' + (start + fade).toFixed(0) + 'px)'
    ].join(', ');
    bars.style.webkitMaskImage = mask;
    bars.style.maskImage = mask;
  }
  sync();
  window.addEventListener('resize', sync);
  if (mobile.addEventListener) mobile.addEventListener('change', sync);
  window.addEventListener('load', sync);
})();
