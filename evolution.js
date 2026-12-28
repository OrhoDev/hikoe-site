(() => {
  const evo = document.getElementById('evo');
  if (!evo) return;

  const TIERS = [
    { key: 'base', name: 'Base' },
    { key: 'awakened', name: 'Awakened' },
    { key: 'ascended', name: 'Ascended' },
    { key: 'radiant', name: 'Radiant' },
    { key: 'mythic', name: 'Mythic' },
    { key: 'ethereal', name: 'Ethereal' },
  ];
  const LAST = TIERS.length - 1;
  const STEP_MS = 1050;
  const ETHEREAL_HOLD_MS = 1600;
  const FADE_MS = 180;
  const src = (i) => 'assets/cards/gojo-' + TIERS[i].key + '.webp';

  const stage = evo.querySelector('.evo-stage');
  const front = evo.querySelector('.evo-card.is-front');
  const back = evo.querySelector('.evo-card.is-back');
  const fill = evo.querySelector('.ki-fill');
  const nameEl = evo.querySelector('.evo-name');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let current = LAST;
  let timer = null;
  let fadeTimer = null;
  let visible = false;
  let token = 0;

  // Fetch the other tiers only once the section is close to the screen.
  const preload = () => TIERS.forEach((_, i) => { const im = new Image(); im.src = src(i); });
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { near.disconnect(); preload(); }
    }, { rootMargin: '100px' });
    near.observe(evo);
  } else {
    preload();
  }

  const level = (i) => (i / LAST) * 100;

  function setWidth(pct) {
    fill.style.transition = 'none';
    fill.style.width = pct + '%';
    void fill.offsetWidth;
    fill.style.transition = '';
  }

  // Charge the hairline from this tier's level toward the next one.
  function charge(ms) {
    setWidth(level(current));
    if (current === LAST || reduceMotion.matches) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transition = 'width ' + ms + 'ms linear';
      fill.style.width = level(current + 1) + '%';
    }));
  }

  function paint() {
    evo.dataset.tier = String(current);
    nameEl.textContent = TIERS[current].name;
    front.alt = 'Satoru Gojo card, ' + TIERS[current].name + ' tier';
  }

  function show(next, done) {
    const my = ++token;
    clearTimeout(fadeTimer);
    const pre = new Image();
    pre.src = src(next);
    const ready = pre.decode ? pre.decode().catch(() => {}) : Promise.resolve();
    ready.then(() => {
      if (my !== token) return;
      back.src = front.getAttribute('src');
      back.style.opacity = '1';
      front.style.transition = 'none';
      front.style.opacity = '0';
      front.src = src(next);
      const prev = current;
      current = next;
      paint();
      if (next === 0 && prev === LAST) setWidth(0);
      else setWidth(level(next));
      requestAnimationFrame(() => {
        if (my !== token) return;
        front.style.transition = '';
        front.style.opacity = '1';
        if (!reduceMotion.matches) {
          stage.classList.remove('is-evolving');
          void stage.offsetWidth;
          stage.classList.add('is-evolving');
        }
        fadeTimer = setTimeout(() => { if (my === token) back.style.opacity = '0'; }, FADE_MS + 40);
        if (done) done();
      });
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (!visible || document.hidden) return;
    const wait = current === LAST ? ETHEREAL_HOLD_MS : STEP_MS;
    charge(STEP_MS);
    timer = setTimeout(() => {
      show((current + 1) % TIERS.length, schedule);
    }, wait);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) schedule(); else { clearTimeout(timer); setWidth(level(current)); }
    }, { threshold: 0.3 }).observe(evo);
  } else {
    visible = true;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(timer); else schedule();
  });

  // Start the story at Base.
  front.style.transition = 'none';
  front.src = src(0);
  current = 0;
  paint();
  setWidth(0);
  const start = () => { front.style.transition = ''; schedule(); };
  if (front.decode) front.decode().then(start, start); else start();
})();
