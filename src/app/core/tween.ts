export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Appelle `step` de 0 à 1 (sortie cubique) ; directement à 1 en mouvement réduit. Renvoie l'annulation. */
export function tween(duration: number, step: (k: number) => void): () => void {
  if (prefersStill()) {
    step(1);
    return () => {};
  }
  const start = performance.now();
  let frame = requestAnimationFrame(function next(now) {
    const p = Math.min(1, Math.max(0, now - start) / duration);
    step(1 - (1 - p) ** 3);
    if (p < 1) frame = requestAnimationFrame(next);
  });
  return () => cancelAnimationFrame(frame);
}
