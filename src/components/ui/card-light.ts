// Adapted from the Spotlight Card and Magnet interactions at reactbits.dev.
// Delegate once so streamed cards and filtered results need no extra listeners.
const targets = [
  ".home-page .quick-access > a",
  ".home-page .program-card",
  ".home-page .smart-card",
  ".services-page .service-row",
  ".catalog-card",
].join(",");

export function bindCardLight() {
  const fine = matchMedia("(any-hover: hover) and (any-pointer: fine)");
  let card: HTMLElement | null = null;
  let frame = 0;
  let x = 0;
  let y = 0;

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!card) return;
    card.removeAttribute("data-lit");
    for (const key of ["--light-x", "--light-y", "--pull-x", "--pull-y"])
      card.style.removeProperty(key);
    card = null;
  }

  function paint() {
    frame = 0;
    if (!card?.isConnected) return clear();
    const box = card.getBoundingClientRect();
    if (!box.width || !box.height) return clear();
    const dx = x - box.left;
    const dy = y - box.top;
    card.style.setProperty("--light-x", dx + "px");
    card.style.setProperty("--light-y", dy + "px");
    card.style.setProperty("--pull-x", (dx / box.width - 0.5) * 9 + "px");
    card.style.setProperty("--pull-y", (dy / box.height - 0.5) * 8 + "px");
    card.setAttribute("data-lit", "");
  }

  function move(event: PointerEvent) {
    if (!fine.matches || event.pointerType === "touch") return clear();
    const next =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>(targets)
        : null;
    if (card !== next) clear();
    if (!next) return;
    card = next;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  document.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerleave", clear);
  window.addEventListener("blur", clear);
  window.addEventListener("scroll", clear, { passive: true });
  return () => {
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerleave", clear);
    window.removeEventListener("blur", clear);
    window.removeEventListener("scroll", clear);
    clear();
  };
}
