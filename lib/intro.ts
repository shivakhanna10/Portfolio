/** Runs `cb` once, when the hero should start entering (the splash opening, or straight away). */
export function onHeroStart(cb: () => void): () => void {
  const d = document.documentElement;
  if (d.classList.contains("intro-done")) {
    cb();
    return () => {};
  }
  let fired = false;
  const run = () => {
    if (fired) return;
    fired = true;
    cb();
  };
  window.addEventListener("intro:lift", run);
  window.addEventListener("intro:done", run);
  return () => {
    window.removeEventListener("intro:lift", run);
    window.removeEventListener("intro:done", run);
  };
}
