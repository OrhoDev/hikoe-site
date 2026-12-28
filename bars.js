(() => {
  const roster = document.querySelector(".roster");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const setPaused = (paused) => {
    document.body.classList.toggle("motion-paused", paused);
  };

  document.addEventListener("visibilitychange", () => {
    setPaused(document.hidden);
  });

  if (!roster || !("IntersectionObserver" in window) || reduceMotion.matches) return;

  const observer = new IntersectionObserver((entries) => {
    roster.classList.toggle("is-idle", !entries[0].isIntersecting);
  }, { rootMargin: "80px 0px" });
  observer.observe(roster);
})();

// Swap in the animated hero cards after everything else has loaded.
window.addEventListener('load', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('img[data-anim]').forEach((img) => {
    const next = new Image();
    next.onload = () => { img.src = next.src; };
    next.src = img.dataset.anim;
  });
});
