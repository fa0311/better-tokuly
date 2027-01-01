import { type Locator, type Page, test } from "@playwright/test";
import { expect } from "./support";

/**
 * What comes by over any page and leaves by itself: a toast, a celebration's card with its light, what falls with it.
 * It lies over the words, not under them.
 */
const PASSING =
  '[data-sonner-toaster], :has(> [data-testid="quest-reveal"]), [data-testid="falling"]';

/** The contrast WCAG asks of words (1.4.3). */
const ENOUGH = 4.5;

/**
 * Whether every word in `root` that stands over a photo or a film is read even where that is pure white: each is made
 * so, and the words' colour is held against the brightest point of what they stand on. Words on a ground that lets
 * nothing through are the theme's, and a control that is off may be faint.
 */
export async function expectReadOverWhite(page: Page, root: Locator): Promise<void> {
  await expect(root).toBeVisible();
  // Out from under the bars of the page.
  await root.evaluate((element) => element.scrollIntoView({ block: "center" }));
  // What is fading in is not there yet, and what is fading out is no longer read.
  await root.evaluate((element) =>
    Promise.allSettled(
      element
        .getAnimations({ subtree: true })
        .filter((animation) => animation instanceof CSSTransition)
        .map((transition) => transition.finished),
    ),
  );
  const white = await page.addStyleTag({
    // What takes no press would not be found under a point either.
    content: `${PASSING}, :is(${PASSING}) * { visibility: hidden !important } img, video { filter: brightness(0) invert(1) !important; opacity: 1 !important } * { pointer-events: auto !important }`,
  });
  const words = await root.evaluate((element) => {
    const overPicture = (x: number, y: number) => {
      const at = document.elementsFromPoint(x, y);
      // What is only said to a screen reader, or clipped away, is on no picture.
      if (!at.some((one) => element.contains(one))) return false;
      for (const one of at) {
        if (one.matches("img, video")) return true;
        const ground = getComputedStyle(one).backgroundColor;
        if (!/^rgba|\/|^transparent$/.test(ground)) return false;
      }
      return false;
    };
    const found: { text: string; color: string; box: [number, number, number, number] }[] = [];
    // The words of a custom element (the player's) are in its shadow root.
    const textsIn = (root: Node): Node[] => {
      const texts: Node[] = [];
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let node: Node | null = root; node; node = walk.nextNode()) {
        if (node.nodeType === Node.TEXT_NODE) texts.push(node);
        else if (node instanceof Element && node.shadowRoot)
          texts.push(...textsIn(node.shadowRoot));
      }
      return texts;
    };
    const read = textsIn(element);
    // The words stay as they are read here until their picture is taken: a delay or a clock that counts on
    // meanwhile would leave the ground of other words under the place of these.
    const latest = new Map<Node, string | null>();
    const kept = new Map(read.map((node) => [node, node.nodeValue]));
    const keep = new MutationObserver((changes) => {
      for (const { target } of changes) {
        if (!kept.has(target) || target.nodeValue === kept.get(target)) continue;
        latest.set(target, target.nodeValue);
        target.nodeValue = kept.get(target) ?? null;
      }
    });
    for (const node of read) keep.observe(node, { characterData: true });
    Object.assign(window, {
      letWordsGo: () => {
        keep.disconnect();
        for (const [node, value] of latest) node.nodeValue = value;
      },
    });
    // What draws the words: a slot has no box of its own, and counts as not visible.
    const holderOf = (node: Node): Element | null => {
      const parent =
        node.parentNode instanceof ShadowRoot ? node.parentNode.host : node.parentElement;
      return parent && getComputedStyle(parent).display === "contents" ? holderOf(parent) : parent;
    };
    for (const node of read) {
      const text = node.textContent?.trim();
      const parent = holderOf(node);
      if (!text || !parent?.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
        continue;
      if (parent.closest(":disabled, [data-disabled], [aria-disabled=true]")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const { x, y, width, height } of range.getClientRects()) {
        if (width < 3 || height < 3 || !overPicture(x + width / 2, y + height / 2)) continue;
        found.push({ text, color: getComputedStyle(parent).color, box: [x, y, width, height] });
      }
    }
    return found;
  });
  const hidden = await page.addStyleTag({
    content:
      "* { color: transparent !important; text-shadow: none !important; transition: none !important } svg { visibility: hidden !important }",
  });
  const picture = (await page.screenshot({ scale: "css" })).toString("base64");
  await page.evaluate(() => (window as unknown as { letWordsGo(): void }).letWordsGo());
  await hidden.evaluate((style) => (style as Element).remove());
  await white.evaluate((style) => (style as Element).remove());

  const contrasts = await page.evaluate(
    async ({ picture, words }) => {
      const bytes = Uint8Array.from(atob(picture), (char) => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("no canvas");
      const luminance = (rgb: number[]) =>
        rgb
          .map((value) => value / 255)
          .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
          .reduce((sum, value, at) => sum + value * [0.2126, 0.7152, 0.0722][at]!, 0);
      const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      context.drawImage(bitmap, 0, 0);
      const grounds = words.map(({ box: [x, y, width, height] }) => {
        const { data } = context.getImageData(x + 1, y + 1, width - 2, height - 2);
        let brightest = [0, 0, 0];
        for (let at = 0; at < data.length; at += 4) {
          const point = [...data.slice(at, at + 3)];
          if (luminance(point) > luminance(brightest)) brightest = point;
        }
        return brightest;
      });
      return words.map(({ text, color }, at) => {
        const ground = grounds[at]!;
        // The words' own colour may let the ground through.
        context.fillStyle = `rgb(${ground.join(" ")})`;
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const drawn = [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
        return {
          text,
          ground: ground.join(" "),
          ratio: Math.round(ratio(luminance(drawn), luminance(ground)) * 100) / 100,
        };
      });
    },
    { picture, words },
  );
  test.info().annotations.push({
    type: "lowest contrast",
    description: `${Math.min(...contrasts.map(({ ratio }) => ratio))} of ${contrasts.length} words`,
  });
  expect(contrasts).not.toEqual([]);
  expect(contrasts.filter(({ ratio }) => ratio < ENOUGH)).toEqual([]);
}

/** {@link expectReadOverWhite} of the photo viewer, on a screen as large as its photo: the words at its edges are over it. */
export async function expectViewerReadOverWhite(page: Page, viewer: Locator): Promise<void> {
  const before = page.viewportSize();
  const photo = viewer.locator(".yarl__slide_current img.yarl__slide_image");
  await expect
    .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await page.setViewportSize(
    await photo.evaluate(({ naturalWidth: width, naturalHeight: height }: HTMLImageElement) => ({
      width,
      height,
    })),
  );
  await expectReadOverWhite(page, viewer);
  if (before) await page.setViewportSize(before);
}
