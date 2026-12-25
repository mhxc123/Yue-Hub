// Effect 08 — Variant C: Chromatic Shockwave Iris Wipe (Dynamic Math.hypot + View Transition)

export function triggerChromaticThemeSwitch(
  event: React.MouseEvent | { clientX: number; clientY: number },
  toggleDarkMode: () => void
) {
  const x = event.clientX ?? window.innerWidth - 40;
  const y = event.clientY ?? 32;
  const maxR = Math.ceil(
    Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  );

  // Spawn chromatic shockwave ring overlay
  const ring = document.createElement('div');
  ring.setAttribute('aria-hidden', 'true');
  ring.style.cssText = `
    position: fixed;
    left: ${x}px;
    top: ${y}px;
    width: ${maxR * 2}px;
    height: ${maxR * 2}px;
    border-radius: 9999px;
    pointer-events: none;
    z-index: 99999;
    border: 3px solid rgba(56, 189, 248, 0.92);
    box-shadow: 0 0 24px rgba(192, 132, 252, 0.85), inset 0 0 18px rgba(34, 211, 238, 0.75);
    transform: translate(-50%, -50%) scale(0);
    opacity: 0.95;
    will-change: transform, opacity;
  `;
  document.body.appendChild(ring);

  const duration = 560;
  const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';

  requestAnimationFrame(() => {
    ring.style.transition = `transform ${duration}ms ${easing}, opacity ${duration}ms ease-out`;
    ring.style.transform = 'translate(-50%, -50%) scale(1.04)';
    ring.style.opacity = '0';
  });
  window.setTimeout(() => ring.remove(), duration + 80);

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> };
  };

  if (doc.startViewTransition) {
    const transition = doc.startViewTransition(() => {
      toggleDarkMode();
    });
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxR}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration,
            easing,
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Ignore if transition aborted
      });
  } else {
    toggleDarkMode();
  }
}
