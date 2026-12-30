/**
 * For a list that follows its end while the reader does: `moved` where they scrolled it, and `resized`
 * after it (`list`) or what is in it (`content`) got another size. As a phone's keyboard takes its room,
 * the browser scrolls the list too, before anyone is told of the new height: that is not the reader
 * leaving the end, and only `resized` comes of it.
 */
export function watchList(
  list: HTMLElement,
  content: HTMLElement,
  { moved, resized }: { moved(): void; resized(): void },
): () => void {
  let height = list.clientHeight;
  const onScroll = () => list.clientHeight === height && moved();
  const observer = new ResizeObserver(() => {
    height = list.clientHeight;
    resized();
  });
  list.addEventListener("scroll", onScroll, { passive: true });
  observer.observe(list);
  observer.observe(content);
  return () => {
    list.removeEventListener("scroll", onScroll);
    observer.disconnect();
  };
}
