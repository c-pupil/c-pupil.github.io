(() => {
  const profile = document.querySelector('.profile');
  const page = profile.querySelector('.page');
  const layer = profile.querySelector('.profile-meteors');
  const meteor = layer.querySelector('.profile-meteor');
  const impact = layer.querySelector('.meteor-impact');
  const ripple = impact.querySelector('.meteor-ripple');
  const flash = impact.querySelector('.meteor-flash');
  const title = profile.querySelector('.meteor-title');
  const titleText = title.querySelector('.meteor-title-text');
  const titleSparks = title.querySelector('.meteor-title-sparks');
  const lane = profile.querySelector('.profile-landing');
  const works = [...document.querySelectorAll('.work[data-short-title]')].map(work => ({
    name: work.dataset.shortTitle,
    hash: '#' + work.querySelector('h3').id,
  }));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover)');
  let visible = true;
  let flight = null;
  let left = Math.random() < 0.5;
  const previousTrack = { left: null, right: null };
  let cancelArrival;
  let highlightedArticle;
  let highlightTimeout;
  let bounce;
  let titleMotion;

  if (!works.length) return;
  lane.hidden = false;

  function makeSparks(container, className, count) {
    return Array.from({ length: count }, () => {
      const spark = document.createElement('span');
      spark.className = className;
      container.append(spark);
      return spark;
    });
  }

  const sparks = makeSparks(impact, 'meteor-spark', 11);
  const halo = makeSparks(titleSparks, 'meteor-title-spark', 9);

  function chooseWork() {
    const choices = works.length > 1 ? works.filter(work => work.hash !== title.hash) : works;
    const work = choices[Math.floor(Math.random() * choices.length)];
    titleText.textContent = work.name;
    title.href = work.hash;
    title.hidden = false;
  }

  function pathFor(bounds) {
    const gutter = Math.max(0, (bounds.width - page.offsetWidth) / 2);
    const onLeft = left;
    left = !left;
    const side = onLeft ? 'left' : 'right';
    const sideX = offset => onLeft ? offset : bounds.width - offset;
    const options = ['inward', 'straight', 'outward'].filter(track => track !== previousTrack[side]);
    const track = options[Math.floor(Math.random() * options.length)];
    previousTrack[side] = track;
    const startY = 22 + Math.random() * 46;
    const endY = bounds.height - 14 - Math.random() * 7;

    if (gutter >= 96) {
      const outer = 11;
      const inner = gutter - Math.min(54, Math.max(23, gutter * 0.17));
      const space = inner - outer;
      const tilt = track === 'straight'
        ? (Math.random() - 0.5) * 13
        : Math.min(150, space * (0.29 + Math.random() * 0.37)) * (track === 'inward' ? 1 : -1);
      const middle = outer + Math.abs(tilt) / 2 + Math.random() * (space - Math.abs(tilt));
      const startX = sideX(middle - tilt / 2);
      const endX = sideX(middle + tilt / 2);
      return { x: endX, y: endY, path: `M ${startX} ${startY} L ${endX} ${endY}` };
    }

    const edge = () => Math.max(5, Math.min(gutter - 6, 6 + gutter * (0.12 + Math.random() * 0.2)));
    const startX = sideX(edge());
    const turnX = sideX(edge());
    const turnY = lane.getBoundingClientRect().top - bounds.top + 5;
    const remainingY = endY - turnY;
    const endInset = track === 'inward'
      ? bounds.width * (0.17 + Math.random() * 0.26)
      : gutter + bounds.width * (0.025 + Math.random() * 0.075);
    const endX = sideX(endInset);
    const curveX = track === 'outward'
      ? sideX(endInset + Math.min(38, bounds.width * 0.1))
      : turnX + (endX - turnX) * 0.66;
    return {
      x: endX,
      y: endY,
      compact: true,
      path: `M ${startX} ${startY} L ${turnX} ${turnY} C ${turnX} ${turnY + remainingY * 0.42}, ${curveX} ${endY - remainingY * 0.33}, ${endX} ${endY}`,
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

  function placeTitle(x, y) {
    const inset = title.offsetWidth / 2 + 21;
    const narrow = layer.clientWidth - page.offsetWidth < 192;
    title.classList.add('is-landed');
    title.style.left = Math.max(inset, Math.min(layer.clientWidth - inset, x)) + 'px';
    title.style.top = (narrow ? Math.max(y, layer.clientHeight - 14) : y) + 'px';
  }

  function titleHeld() {
    return document.activeElement === title || (hover.matches && title.matches(':hover'));
  }

  function animateTitle() {
    titleMotion?.cancel();
    const animation = title.animate([
      { opacity: 0, transform: 'translate(-50%, -12%)', easing: 'ease-out' },
      { opacity: 0.71, transform: 'translate(-50%, -112%)', offset: 0.17 },
      { opacity: 0.62, transform: 'translate(-50%, -132%)', offset: 0.59, easing: 'ease-in-out' },
      { opacity: 0, transform: 'translate(-50%, -145%)' },
    ], { duration: 3050, fill: 'forwards' });

    titleMotion = animation;
    animation.onfinish = () => {
      if (titleMotion !== animation) return;
      titleMotion = null;
      title.hidden = true;
      animation.cancel();
    };
  }

  function surroundTitle() {
    const radiusX = title.offsetWidth / 2 + 10;
    const radiusY = title.offsetHeight / 2 + 3;
    halo.forEach((spark, index) => {
      const angle = (index / halo.length) * Math.PI * 2 + Math.random() * 0.18;
      const position = (distance, turn, size) =>
        `translate(${Math.cos(angle + turn) * radiusX * distance}px, ${Math.sin(angle + turn) * radiusY * distance}px) scale(${size})`;

      spark.animate([
        { opacity: 0, transform: position(0.45, 0, 0.3) },
        { opacity: 0.9, transform: position(0.88, 0.12, 1), offset: 0.24 },
        { opacity: 0.6, transform: position(1, 0.4, 0.83), offset: 0.58 },
        { opacity: 0, transform: position(1.22, 0.73, 0.3) },
      ], { duration: 1220 + Math.random() * 360, easing: 'ease-out' });
    });
  }

  function showTitle(x, y) {
    if (titleHeld()) return;
    chooseWork();
    placeTitle(x, y);
    animateTitle();
    surroundTitle();
  }

  function holdTitle() {
    if (!titleMotion) return;
    titleMotion.pause();
    titleMotion.currentTime = Math.max(530, Math.min(titleMotion.currentTime, 1790));
  }

  function resumeTitle() {
    if (titleHeld() || title.hidden || reducedMotion.matches || !title.classList.contains('is-landed')) return;
    if (!titleMotion) {
      animateTitle();
      titleMotion.currentTime = 530;
    }
    titleMotion.play();
  }

  function highlightWork(article) {
    clearTimeout(highlightTimeout);
    bounce?.cancel();
    highlightedArticle?.classList.remove('is-meteor-highlight');
    highlightedArticle = article;
    article.classList.add('is-meteor-highlight');
    if (!reducedMotion.matches) {
      bounce = article.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(-6px)', offset: 0.32 },
        { transform: 'translateY(0)', offset: 0.62 },
        { transform: 'translateY(-2px)', offset: 0.79 },
        { transform: 'translateY(0)' },
      ], { duration: 630, easing: 'ease-in-out' });
    }
    highlightTimeout = setTimeout(() => article.classList.remove('is-meteor-highlight'), 2300);
  }

  function followWork(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const heading = document.getElementById(title.hash.slice(1));
    const article = heading?.closest('.work');
    if (!article) return;

    event.preventDefault();
    cancelArrival?.();
    if (location.hash !== title.hash) history.pushState(null, '', title.hash);
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });

    if (reducedMotion.matches) {
      article.scrollIntoView({ block: 'center', behavior: 'instant' });
      highlightWork(article);
      return;
    }

    const arrive = () => {
      cancelArrival();
      highlightWork(article);
    };
    const fallback = setTimeout(arrive, 750);
    cancelArrival = () => {
      clearTimeout(fallback);
      document.removeEventListener('scrollend', arrive);
      cancelArrival = null;
    };
    document.addEventListener('scrollend', arrive, { once: true });
    article.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function canFly() {
    return visible && !document.hidden && !reducedMotion.matches;
  }

  function fly() {
    const { x, y, path, compact } = pathFor(layer.getBoundingClientRect());
    meteor.style.offsetPath = `path("${path}")`;
    const taper = compact ? [
      { width: getComputedStyle(meteor).width, offset: 0.72 },
      { width: '15px', offset: 0.88 },
    ] : [];
    const animation = meteor.animate([
      { opacity: 0, offsetDistance: '0%' },
      { opacity: 0.98, offset: 0.1 },
      ...taper,
      { opacity: 0.92, offset: 0.97 },
      { opacity: 0, offsetDistance: '100%', ...(compact ? { width: '15px' } : {}) },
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
    for (const animation of [...layer.getAnimations({ subtree: true }), ...title.getAnimations({ subtree: true })]) animation.cancel();
    titleMotion = null;
    flight = null;
  }

  function syncMotion() {
    if (!canFly()) {
      reset();
      if (reducedMotion.matches) {
        meteor.style.removeProperty('offset-path');
        title.classList.remove('is-landed');
        title.style.removeProperty('left');
        title.style.removeProperty('top');
        if (!titleText.textContent) chooseWork();
        title.hidden = false;
      } else if (!titleHeld()) {
        title.hidden = true;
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
    if (!reducedMotion.matches) {
      if (document.activeElement === title) {
        placeTitle(parseFloat(title.style.left) || layer.clientWidth / 2, layer.clientHeight - 15);
      } else {
        title.hidden = true;
      }
    }
    syncMotion();
  }).observe(layer);
  title.addEventListener('click', followWork);
  title.addEventListener('focus', holdTitle);
  title.addEventListener('blur', resumeTitle);
  title.addEventListener('pointerenter', () => { if (hover.matches) holdTitle(); });
  title.addEventListener('pointerleave', resumeTitle);
  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches && !titleHeld()) title.hidden = true;
    syncMotion();
  });
  syncMotion();
})();
