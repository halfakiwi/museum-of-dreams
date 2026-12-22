(() => {
  const layer = document.querySelector('.stardust');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const limit = 32;
  let lastTrail = -Infinity;

  function emit(x, y, dx, dy, kind, gold = false) {
    if (layer.childElementCount >= limit) layer.firstElementChild.remove();

    const particle = document.createElement('span');
    particle.className = kind;
    particle.setAttribute('aria-hidden', 'true');
    if (kind === 'spark') particle.textContent = '✦';
    const size = kind === 'dot' ? 2 + Math.random() * 2 : 7 + Math.random() * 6;
    Object.assign(particle.style, {
      left: x + 'px',
      top: y + 'px',
      color: gold || Math.random() < 0.5 ? 'var(--dust-gold)' : 'var(--dust-lavender)',
      fontSize: size + 'px',
      animationDuration: (kind === 'ripple' ? 420 : 500 + Math.random() * 380) + 'ms'
    });
    particle.style.setProperty('--dx', dx + 'px');
    particle.style.setProperty('--dy', dy + 'px');
    particle.style.setProperty('--alpha', 0.58 + Math.random() * 0.36);
    layer.append(particle);
  }

  layer.addEventListener('animationend', event => event.target.remove());
  reduced.addEventListener('change', () => layer.replaceChildren());

  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !mouse.matches || reduced.matches ||
        event.timeStamp - lastTrail < 48 || document.documentElement.dataset.entranceActive ||
        event.target.closest('dialog, input, textarea, select, nav')) return;

    lastTrail = event.timeStamp;
    emit(event.clientX, event.clientY, Math.random() * 22 - 11, 10 + Math.random() * 18,
      Math.random() < 0.4 ? 'spark' : 'dot');
  }, { passive: true });

  // Gallery handlers have already updated aria-pressed and removed any discarded clones.
  document.addEventListener('click', event => {
    if (reduced.matches) return;
    const action = event.target.closest('.primary-link, .journal-save, .lookup-submit, .favorite-toggle');
    if (!action || !action.isConnected) return;
    const favorite = action.matches('.favorite-toggle');
    if (favorite && action.getAttribute('aria-pressed') !== 'true') return;

    const rect = action.getBoundingClientRect();
    const centered = favorite || event.detail === 0;
    const x = centered ? rect.left + rect.width / 2 : event.clientX;
    const y = centered ? rect.top + rect.height / 2 : event.clientY;
    if (!favorite) emit(x, y, 0, 0, 'ripple', true);
    for (let i = 0; i < 7; i++) {
      const angle = i * 2 * Math.PI / 7 + Math.random() * 0.3;
      const distance = 24 + Math.random() * 22;
      emit(x, y, Math.cos(angle) * distance, Math.sin(angle) * distance,
        i % 2 ? 'dot' : 'spark', favorite);
    }
  });
})();
