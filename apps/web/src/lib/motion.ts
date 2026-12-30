/** The person asked for no motion: ドパガキ度 0, or the system setting. */
export function motionOff(): boolean {
  return (
    document.documentElement.dataset.dopa === "0" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
