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
  const STEP_MS = 2200;
  const FADE_MS = 420;
  const PAUSE_AFTER_PICK_MS = 6000;
  const src = (i) => 'assets/cards/gojo-' + TIERS[i].key + '.webp';

  const stage = evo.querySelector('.evo-stage');
  const front = evo.querySelector('.evo-card.is-front');
  const back = evo.querySelector('.evo-card.is-back');
  const fill = evo.querySelector('.ki-fill');
  const nameEl = evo.querySelector('.evo-name');
  const stepEl = evo.querySelector('.evo-step');
  const buttons = [...evo.querySelectorAll('.evo-picker button')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let current = LAST;
  let timer = null;
  let resumeTimer = null;
  let fadeTimer = null;
  let visible = true;
  let token = 0;

  TIERS.forEach((_, i) => { const im = new Image(); im.src = src(i); });

  const level = (i) => (i / LAST) * 100;

  function setWidth(pct, animate) {
    if (!animate || reduceMotion.matches) {
      fill.style.transition = 'none';
      fill.style.width = pct + '%';
      void fill.offsetWidth;
      fill.style.transition = '';
      return;
    }
    fill.style.transition = '';
    fill.style.width = pct + '%';
  }

  // Charge the Ki bar from this tier's level toward the next one over the step.
  function charge() {
    setWidth(level(current), false);
    if (current === LAST || reduceMotion.matches) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transition = 'width ' + STEP_MS + 'ms linear';
      fill.style.width = level(current + 1) + '%';
    }));
  }

  function paintLabels() {
    evo.dataset.tier = String(current);
    nameEl.textContent = TIERS[current].name;
    stepEl.textContent = (current + 1) + ' / ' + TIERS.length;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === current ? 'true' : 'false'));
    front.alt = 'Satoru Gojo card, ' + TIERS[current].name + ' tier';
  }

  function show(next, done) {
    const my = ++token;
    clearTimeout(fadeTimer);
    const incoming = src(next);
    const pre = new Image();
    pre.src = incoming;
    const ready = pre.decode ? pre.decode().catch(() => {}) : Promise.resolve();
    ready.then(() => {
      if (my !== token) return;
      back.src = front.getAttribute('src');
      back.style.opacity = '1';
      front.style.transition = 'none';
      front.style.opacity = '0';
      front.src = incoming;
      const prev = current;
      current = next;
      paintLabels();
      if (next === 0 && prev === LAST) setWidth(0, false);
      else setWidth(level(next), true);

      const reveal = () => {
        if (my !== token) return;
        front.style.transition = '';
        front.style.opacity = '1';
        if (!reduceMotion.matches) {
          stage.classList.remove('is-evolving');
          void stage.offsetWidth;
          stage.classList.add('is-evolving');
        }
        fadeTimer = setTimeout(() => { if (my === token) back.style.opacity = '0'; }, FADE_MS + 80);
        if (done) done();
      };
      requestAnimationFrame(reveal);
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (!visible || document.hidden) return;
    charge();
    timer = setTimeout(() => {
      show((current + 1) % TIERS.length, schedule);
    }, STEP_MS);
  }

  buttons.forEach((b, i) => {
    b.addEventListener('click', () => {
      clearTimeout(timer);
      clearTimeout(resumeTimer);
      if (i !== current) show(i, null);
      else setWidth(level(current), false);
      resumeTimer = setTimeout(schedule, PAUSE_AFTER_PICK_MS);
    });
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) schedule(); else { clearTimeout(timer); setWidth(level(current), false); }
    }, { threshold: 0.35 }).observe(evo);
  } else {
    visible = true;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(timer); else schedule();
  });

  // Start the story at Base.
  const begin = () => {
    front.style.transition = 'none';
    front.src = src(0);
    current = 0;
    paintLabels();
    setWidth(0, false);
    const start = () => { front.style.transition = ''; schedule(); };
    if (front.decode) front.decode().then(start, start); else start();
  };
  begin();
})();
