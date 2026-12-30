/**
 * Makes a text area as high as what is written in it, up to `tallest`. What holds it keeps its height
 * while it is measured: a page, a sheet or a talk that is shorter for that moment loses the place it is
 * scrolled to.
 */
export function growWithText(field: HTMLTextAreaElement, tallest = Number.POSITIVE_INFINITY): void {
  const holder = field.parentElement;
  if (holder) holder.style.minHeight = `${holder.offsetHeight}px`;
  // Not stretched to that height, or it would never get shorter.
  field.style.alignSelf = "flex-start";
  field.style.height = "auto";
  field.style.height = `${Math.min(field.scrollHeight, tallest)}px`;
  field.style.alignSelf = "";
  if (holder) holder.style.minHeight = "";
}
