(() => {
  const profile = document.querySelector('.profile');
  const page = profile.querySelector('.page');
  const layer = profile.querySelector('.profile-meteors');
  const meteor = layer.querySelector('.profile-meteor');
  const impact = layer.querySelector('.meteor-impact');
  const discovery = profile.querySelector('.profile-discovery');
  const link = discovery.querySelector('a');
  const title = link.querySelector('span');
  const works = [...document.querySelectorAll('.work[data-short-title]')].map(work => ({
    title: work.dataset.shortTitle,
    id: work.querySelector('h3').id,
  }));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover)');
  let visible = true;
  let flight = null;
  let currentWork = null;

  if (!works.length) return;
  discovery.hidden = false;

  function revealWork(animated) {
    const interacting = document.activeElement === link || (hover.matches && link.matches(':hover'));
    if (currentWork && interacting) return;
    const choices = works.length > 1 ? works.filter(work => work !== currentWork) : works;
    currentWork = choices[Math.floor(Math.random() * choices.length)];
    title.textContent = currentWork.title;
    link.href = '#' + currentWork.id;
    link.classList.add('is-visible');

    if (animated) {
      link.animate([
        { opacity: 0.45, transform: 'translate(0.3rem, 0.35rem)' },
        { opacity: 1, transform: 'translate(0, 0)' },
      ], { duration: 490, easing: 'ease-out' });
    }
  }

  function splash(x, y) {
    impact.style.left = x + 'px';
    impact.style.top = y + 'px';
    impact.animate([
      { opacity: 0.72, transform: 'translate(-50%, -50%) scale(0.3)' },
      { opacity: 0.9, transform: 'translate(-50%, -50%) scale(0.72)', offset: 0.2 },
      { opacity: 0, transform: 'translate(-50%, -50%) scale(1.25)' },
    ], { duration: 670, easing: 'ease-out' });
  }

  function canFly() {
    return visible && !document.hidden && !reducedMotion.matches;
  }

  function fly() {
    const bounds = layer.getBoundingClientRect();
    const column = page.getBoundingClientRect();
    const badge = link.getBoundingClientRect();
    const endX = Math.min(bounds.width - 9, badge.right - bounds.left + 8);
    const endY = badge.top - bounds.top + badge.height / 2 + 3;
    const travelX = Math.min(150, Math.max(8, (bounds.width - column.width) * (0.28 + Math.random() * 0.12)));
    const startX = Math.min(bounds.width - 5, endX + travelX);
    const startY = 25 + Math.random() * 22;
    const angle = Math.atan2(startY - endY, startX - endX);
    const position = (x, y) => `translate(${x - 3.5}px, ${y - 3.5}px) rotate(${angle}rad)`;
    const animation = meteor.animate([
      { opacity: 0, transform: position(startX, startY) },
      { opacity: 1, offset: 0.09 },
      { opacity: 0.9, offset: 0.97 },
      { opacity: 0, transform: position(endX, endY) },
    ], { duration: 4200 });

    flight = animation;
    animation.onfinish = () => {
      if (flight !== animation) return;
      flight = null;
      if (!canFly()) return;
      splash(endX, endY);
      revealWork(true);
      fly();
    };
  }

  function syncMotion() {
    if (!canFly()) {
      flight?.cancel();
      flight = null;
      if (reducedMotion.matches) {
        for (const animation of [...impact.getAnimations(), ...link.getAnimations()]) animation.cancel();
        if (!currentWork) revealWork(false);
      }
      return;
    }
    if (!flight) fly();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(profile);
  new ResizeObserver(() => {
    flight?.cancel();
    flight = null;
    syncMotion();
  }).observe(layer);
  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();
})();
