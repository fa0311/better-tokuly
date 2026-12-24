import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdultsRating } from "./adults-rating";

describe("AdultsRating", () => {
  it("labels a page for adults only, and no other", () => {
    expect(renderToStaticMarkup(<AdultsRating on />)).toBe(
      '<meta name="rating" content="RTA-5042-1996-1400-1577-RTA"/>',
    );
    expect(renderToStaticMarkup(<AdultsRating on={false} />)).toBe("");
    expect(renderToStaticMarkup(<AdultsRating on={undefined} />)).toBe("");
  });
});
