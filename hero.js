const hero = document.querySelector('.studio-hero');
const navigation = document.querySelector('body > header');
const motionButton = hero.querySelector('.studio-motion');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine) and (hover: hover) and (min-width: 45rem)');
const pointerProperties = ['--shift-x', '--shift-y', '--tilt-x', '--tilt-y', '--depth-x', '--depth-y'];
let frame = 0;
let pointer;
let paused = false;
let visible = true;

function updateVisibility() {
  const inView = visible && !document.hidden;
  hero.dataset.inView = String(inView);
  if (!inView) resetPointer();
}

function measureVisibility() {
  const bounds = hero.getBoundingClientRect();
  visible = bounds.bottom > 0 && bounds.top < window.innerHeight;
  updateVisibility();
}

if (typeof IntersectionObserver === 'function') {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateVisibility();
  }).observe(hero);
} else {
  window.addEventListener('scroll', measureVisibility, { passive: true });
  window.addEventListener('resize', measureVisibility);
}
document.addEventListener('visibilitychange', updateVisibility);

function measureHeader() {
  hero.style.setProperty('--nav-height', navigation.getBoundingClientRect().height + 'px');
}

if (typeof ResizeObserver === 'function') {
  new ResizeObserver(measureHeader).observe(navigation);
} else {
  window.addEventListener('resize', measureHeader);
}

function resetPointer() {
  cancelAnimationFrame(frame);
  frame = 0;
  for (const property of pointerProperties) hero.style.removeProperty(property);
}

function updateMotion() {
  const active = !paused && !motionPreference.matches;
  motionButton.hidden = motionPreference.matches;
  motionButton.textContent = active ? 'Pause motion' : 'Resume motion';
  hero.dataset.motion = active ? 'on' : 'off';
  if (!active) resetPointer();
}

hero.addEventListener('pointermove', (event) => {
  if (!finePointer.matches || hero.dataset.motion !== 'on' || hero.dataset.inView !== 'true' || event.pointerType !== 'mouse') return;

  pointer = { x: event.clientX, y: event.clientY };
  if (frame) return;

  frame = requestAnimationFrame(() => {
    frame = 0;
    const bounds = hero.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, 2 * (pointer.x - bounds.left) / bounds.width - 1));
    const y = Math.max(-1, Math.min(1, 2 * (pointer.y - bounds.top) / bounds.height - 1));
    hero.style.setProperty('--shift-x', x * 20 + 'px');
    hero.style.setProperty('--shift-y', y * 14 + 'px');
    hero.style.setProperty('--tilt-x', y * -8 + 'deg');
    hero.style.setProperty('--tilt-y', x * 12 + 'deg');
    hero.style.setProperty('--depth-x', x * -13 + 'px');
    hero.style.setProperty('--depth-y', y * -9 + 'px');
  });
}, { passive: true });

hero.addEventListener('pointerleave', resetPointer);
function watchMedia(query, listener) {
  if (typeof query.addEventListener === 'function') {
    query.addEventListener('change', listener);
  } else {
    query.addListener(listener);
  }
}

watchMedia(finePointer, resetPointer);
watchMedia(motionPreference, updateMotion);
motionButton.addEventListener('click', () => {
  paused = !paused;
  updateMotion();
});
measureHeader();
measureVisibility();
updateMotion();
