import type { LinkTarget } from "#/seams/links";
import targets from "../links";

const open = (path: string) => {
  for (const target of targets as LinkTarget[]) {
    const match = path.match(target.path);
    if (match) return target.screen(match, path);
  }
  return null;
};

describe("moments links", () => {
  it("opens one moment natively, by its ID", () => {
    expect(open("/moments/0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b")).toBe(
      "/moments/friends/0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b",
    );
  });

  it("opens the web's pages on the app's screens", () => {
    expect(open("/moments")).toBe("/moments");
    expect(open("/moments/camera")).toBe("/moments");
    expect(open("/moments/calendar")).toBe("/moments/calendar");
    expect(open("/moments/year")).toBe("/moments/recap");
    expect(open("/moments/friends")).toBe("/moments/friends");
  });

  it("opens the vlog's screen and one vlog by its ID", () => {
    expect(open("/vlog")).toBe("/vlog");
    expect(open("/vlog/0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b")).toBe(
      "/vlog/0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b",
    );
    expect(open("/vlog/somewhere-else")).toBeNull();
  });

  it("claims nothing else under /moments", () => {
    expect(open("/moments/unknown-page")).toBeNull();
  });
});
