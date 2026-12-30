import { expect, it } from "vitest";
import { type Drawn, Place } from ".";

/** A page scrolled by 300 under a window from 100 to 500; a part stands `at` from the page's start. */
function page() {
  let scrolled = 300;
  const part = (at: number, height: number, children: Drawn[] = []) => ({
    at,
    height,
    isConnected: true,
    children,
    getBoundingClientRect() {
      const top = 100 - scrolled + this.at;
      return { top, bottom: top + this.height, height: this.height };
    },
  });
  const contents: Drawn[] = [];
  const place = new Place({
    frame: () => ({ top: 100, bottom: 500 }),
    contents: () => contents,
    scrollBy: (distance) => {
      scrolled += distance;
    },
  });
  return { part, contents, place, scrolled: () => scrolled };
}

it("holds what begins on the screen inside a part that began above it", () => {
  const { part, contents, place, scrolled } = page();
  const [reply, foot] = [part(200, 90), part(350, 40)];
  contents.push(part(0, 900, [part(0, 500, [reply, foot]), part(500, 100)]));
  place.look();
  Object.assign(reply, { isConnected: false });
  foot.at = 250;
  place.hold();
  expect(scrolled()).toBe(200);
});

it("holds what follows a list that is above the screen as a whole", () => {
  const { part, contents, place, scrolled } = page();
  const after = part(320, 100);
  contents.push(part(0, 250, [part(0, 250)]), part(300, 200, [after]));
  place.look();
  after.at = 440;
  place.hold();
  expect(scrolled()).toBe(420);
});

it("lets the page move for the change the reader asked for, and for that one alone", () => {
  const { part, contents, place, scrolled } = page();
  const read = part(400, 100);
  contents.push(part(0, 900, [read]));
  place.letGo();
  place.look();
  read.at = 500;
  place.hold();
  expect(scrolled()).toBe(300);
  place.look();
  read.at = 600;
  place.hold();
  expect(scrolled()).toBe(400);
});
