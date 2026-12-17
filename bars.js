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
    bars.style.backgroundImage = 'url("assets/' + (m ? 'hero-bg-mobile-ext' : 'hero-bg-ext') + '.webp")';
    bars.style.backgroundSize = dw.toFixed(1) + 'px ' + (ext * scale).toFixed(1) + 'px';
    bars.style.backgroundPosition = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px';

    // Seamless at the hero's bottom edge, then ease the beams out like fading light.
    var bottom = hero.offsetTop + hh;
    var fade = m ? 1000 : 1300;
    bars.style.setProperty('--hb', bottom + 'px');
    var mask = [
      'linear-gradient(to bottom',
      'rgba(0,0,0,1) 0',
      'rgba(0,0,0,1) ' + bottom + 'px',
      'rgba(0,0,0,0.84) ' + (bottom + fade * 0.09).toFixed(0) + 'px',
      'rgba(0,0,0,0.6) ' + (bottom + fade * 0.24).toFixed(0) + 'px',
      'rgba(0,0,0,0.34) ' + (bottom + fade * 0.44).toFixed(0) + 'px',
      'rgba(0,0,0,0.15) ' + (bottom + fade * 0.68).toFixed(0) + 'px',
      'rgba(0,0,0,0) ' + (bottom + fade).toFixed(0) + 'px)'
    ].join(', ');
    bars.style.webkitMaskImage = mask;
    bars.style.maskImage = mask;
  }
  sync();
  window.addEventListener('resize', sync);
  if (mobile.addEventListener) mobile.addEventListener('change', sync);
  window.addEventListener('load', sync);
})();
