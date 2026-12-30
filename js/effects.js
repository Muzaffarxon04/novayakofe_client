// Bosh ekran va qadoq sahnasi: skroll va sichqoncha harakati CSS o'zgaruvchilariga yoziladi.
(() => {
  const hero = document.querySelector('.hero');
  const scene = document.querySelector('.scene');
  const steps = scene.querySelectorAll('.scene__step');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  let queued = false;

  function update() {
    queued = false;
    if (!calm) hero.style.setProperty('--fill', clamp(scrollY / hero.offsetHeight).toFixed(3));

    const box = scene.getBoundingClientRect();
    const p = clamp(-box.top / (box.height - innerHeight));
    const step = Math.min(steps.length - 1, Math.floor(p * steps.length));
    scene.style.setProperty('--p', calm ? 0.5 : p.toFixed(3));
    scene.dataset.step = step;
    steps.forEach((el, i) => el.classList.toggle('is-on', i === step));
  }

  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();

  if (!calm && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', (e) => {
      hero.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3));
      hero.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3));
    });
  }
})();
