// Bosh ekran va qadoq sahnasi: skroll va sichqoncha harakati CSS o'zgaruvchilariga yoziladi.
(() => {
  const hero = document.querySelector('.hero');
  const scene = document.querySelector('.scene');
  const steps = scene.querySelectorAll('.scene__step');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const delivery = document.querySelector('.delivery');
  const route = delivery.querySelector('.route');
  const stops = route.querySelectorAll('.steps li');
  const path = route.querySelector('.route__path');
  const bean = route.querySelector('.route__bean');
  let queued = false;

  // Don yo'l bo'ylab yuradi, yetib borgan bekat yonadi.
  function updateRoute() {
    const box = route.getBoundingClientRect();
    const d = clamp((innerHeight * 0.75 - box.top) / Math.max(box.height, innerHeight * 0.45));
    const at = path.getPointAtLength(path.getTotalLength() * d);
    route.style.setProperty('--d', d.toFixed(3));
    bean.setAttribute('transform', `translate(${at.x} ${at.y}) rotate(${d * 540})`);
    stops.forEach((el, i) => el.classList.toggle('is-on', d > 0 && d >= i / (stops.length - 1) - 0.04));
  }

  function update() {
    queued = false;
    if (!calm) hero.style.setProperty('--fill', clamp(scrollY / hero.offsetHeight).toFixed(3));

    const box = scene.getBoundingClientRect();
    const p = clamp(-box.top / (box.height - innerHeight));
    const step = Math.min(steps.length - 1, Math.floor(p * steps.length));
    scene.style.setProperty('--p', calm ? 0.5 : p.toFixed(3));
    scene.dataset.step = step;
    steps.forEach((el, i) => el.classList.toggle('is-on', i === step));

    if (!calm) updateRoute();
  }

  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  if (!calm) delivery.classList.add('is-live');
  update();

  if (!calm && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', (e) => {
      hero.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3));
      hero.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3));
    });
  }
})();
