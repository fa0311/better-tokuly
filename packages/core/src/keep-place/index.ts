/** Where a drawn part stands, in the window's own measure. */
export interface Stands {
  top: number;
  bottom: number;
  height: number;
}

/** A drawn element or view, as far as it is measured here. */
export interface Drawn {
  isConnected: boolean;
  children: ArrayLike<unknown>;
  getBoundingClientRect(): Stands;
}

/** A page that scrolls, as its client draws it. */
export interface Scrolled {
  /** What of it is on the screen before a change; nothing while it is not drawn. */
  frame(): Pick<Stands, "top" | "bottom"> | undefined;
  /** What may be read in it: the first of these with a part on the screen is held. */
  contents(): Iterable<Drawn>;
  /** Moves the page under the window at once, further down by `distance` (up when negative). */
  scrollBy(distance: number): void;
}

/** The parts that begin on the screen, from the top. */
function beginningOn(
  content: Drawn,
  { top, bottom }: Pick<Stands, "top" | "bottom">,
): { part: Drawn; top: number }[] {
  const found: { part: Drawn; top: number }[] = [];
  const within = (drawn: Drawn) => {
    for (const part of Array.from(drawn.children) as Drawn[]) {
      const place = part.getBoundingClientRect();
      if (place.bottom <= top || place.top >= bottom || place.height === 0) continue;
      if (place.top >= top) found.push({ part, top: place.top });
      // Begun above the screen: a part of it may begin on it.
      else within(part);
    }
  };
  within(content);
  return found;
}

/** Holds what is on the screen where it is while what is above it goes, or gets longer or shorter. */
export class Place {
  private seen: { part: Drawn; top: number }[] | undefined;
  private free = false;

  constructor(private readonly page: Scrolled) {}

  /** The next change is what the reader asked for, and shows where it comes. */
  letGo = () => {
    this.free = true;
  };

  /** The change being drawn brought the reader somewhere itself. */
  taken(): void {
    if (this.seen) this.seen = [];
  }

  /** Before a change is drawn. Of several lists drawn anew together, the first looks for all. */
  look(): void {
    const frame = this.page.frame();
    if (this.seen || !frame) return;
    this.seen = [];
    for (const content of this.page.contents()) {
      this.seen = beginningOn(content, frame);
      if (this.seen.length > 0) return;
    }
  }

  /** Once it is: the first part that is still there goes back to where it was. */
  hold(): void {
    const { seen, free } = this;
    this.seen = undefined;
    this.free = false;
    const held = seen?.find(({ part }) => part.isConnected);
    if (free || !held) return;
    const moved = held.part.getBoundingClientRect().top - held.top;
    if (Math.abs(moved) >= 1) this.page.scrollBy(moved);
  }
}
