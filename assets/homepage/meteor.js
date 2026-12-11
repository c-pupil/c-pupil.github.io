(() => {
  const profile = document.querySelector('.profile');
  const page = profile.querySelector('.page');
  const layer = profile.querySelector('.profile-meteors');
  const meteor = layer.querySelector('.profile-meteor');
  const impact = layer.querySelector('.meteor-impact');
  const ripple = impact.querySelector('.meteor-ripple');
  const flash = impact.querySelector('.meteor-flash');
  const title = layer.querySelector('.meteor-title');
  const lane = profile.querySelector('.profile-landing');
  const works = [...document.querySelectorAll('.work[data-short-title]')].map(work => work.dataset.shortTitle);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  let flight = null;
  let left = Math.random() < 0.5;

  if (!works.length) return;
  lane.hidden = false;

  const sparks = Array.from({ length: 11 }, () => {
    const spark = document.createElement('span');
    spark.className = 'meteor-spark';
    impact.append(spark);
    return spark;
  });

  function chooseWork() {
    const choices = works.length > 1 ? works.filter(work => work !== title.textContent) : works;
    title.textContent = choices[Math.floor(Math.random() * choices.length)];
  }

  function pathFor(bounds) {
    const gutter = Math.max(0, (bounds.width - page.offsetWidth) / 2);
    const wide = gutter >= 96;
    const sideX = offset => left ? offset : bounds.width - offset;
    const startX = sideX(Math.max(5, Math.min(gutter - 6, 6 + gutter * (0.12 + Math.random() * 0.2))));
    const endX = sideX(wide ? gutter * (0.42 + Math.random() * 0.43) : bounds.width * (0.17 + Math.random() * 0.26));
    const startY = 24 + Math.random() * 24;
    const endY = bounds.height - 14 - Math.random() * 7;
    left = !left;

    if (wide) {
      return { x: endX, y: endY, path: `M ${startX} ${startY} L ${endX} ${endY}` };
    }

    const turnY = lane.getBoundingClientRect().top - bounds.top + 6;
    const curveX = startX + (endX - startX) * 0.66;
    return {
      x: endX,
      y: endY,
      path: `M ${startX} ${startY} L ${startX} ${turnY} C ${startX} ${turnY + 8}, ${curveX} ${endY - 7}, ${endX} ${endY}`,
    };
  }

  function burst(x, y) {
    impact.style.left = x + 'px';
    impact.style.top = y + 'px';
    const mobileScale = layer.clientWidth < 600 ? 0.76 : 1;

    sparks.forEach((spark, index) => {
      const angle = 0.11 + (index / (sparks.length - 1)) * 2.9 + Math.random() * 0.12;
      const distance = (21 + Math.random() * 34) * mobileScale;
      const dx = Math.cos(angle) * distance;
      const dy = -Math.sin(angle) * distance * 0.65;
      const position = (fraction, size) => `translate(${dx * fraction}px,${dy * fraction}px) scale(${size})`;
      spark.animate([
        { opacity: 0.82, transform: position(0, 0.5) },
        { opacity: 0.88, transform: position(0.72, 0.9), offset: 0.36 },
        { opacity: 0, transform: position(1, 0.3) },
      ], { duration: 620 + Math.random() * 280, easing: 'ease-out' });
    });

    ripple.animate([
      { opacity: 0.8, transform: 'scale(0.3)' },
      { opacity: 0, transform: 'scale(2.9)' },
    ], { duration: 650, easing: 'ease-out' });
    flash.animate([
      { opacity: 0.9, transform: 'scale(0.4)' },
      { opacity: 0, transform: 'scale(1.8)' },
    ], { duration: 360, easing: 'ease-out' });
  }

  function showTitle(x, y) {
    chooseWork();
    const inset = title.offsetWidth / 2 + 12;
    title.style.left = Math.max(inset, Math.min(layer.clientWidth - inset, x)) + 'px';
    title.style.top = y + 'px';
    title.animate([
      { opacity: 0, transform: 'translate(-50%, 0)' },
      { opacity: 0.82, transform: 'translate(-50%, -105%)', offset: 0.14 },
      { opacity: 0.71, transform: 'translate(-50%, -136%)', offset: 0.68 },
      { opacity: 0, transform: 'translate(-50%, -171%)' },
    ], { duration: 2700, easing: 'ease-out' });
  }

  function canFly() {
    return visible && !document.hidden && !reducedMotion.matches;
  }

  function fly() {
    const { x, y, path } = pathFor(layer.getBoundingClientRect());
    meteor.style.offsetPath = `path("${path}")`;
    const animation = meteor.animate([
      { opacity: 0, offsetDistance: '0%' },
      { opacity: 0.98, offset: 0.1 },
      { opacity: 0.92, offset: 0.97 },
      { opacity: 0, offsetDistance: '100%' },
    ], { duration: 4200 });

    flight = animation;
    animation.onfinish = () => {
      if (flight !== animation) return;
      flight = null;
      if (!canFly()) return;
      burst(x, y);
      showTitle(x, y);
      fly();
    };
  }

  function reset() {
    for (const animation of layer.getAnimations({ subtree: true })) animation.cancel();
    flight = null;
  }

  function syncMotion() {
    if (!canFly()) {
      reset();
      if (reducedMotion.matches) {
        meteor.style.removeProperty('offset-path');
        title.style.removeProperty('left');
        title.style.removeProperty('top');
        if (!title.textContent) chooseWork();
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
    reset();
    syncMotion();
  }).observe(layer);
  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();
})();
