import type { Stay } from "@tokuly/core/shorts/stay";
import { describe, expect, it } from "vitest";
import { stayReports } from "./stay";

function setup() {
  const sent: Stay[] = [];
  let at = 0;
  const stay = stayReports(
    (one) => sent.push(one),
    () => at,
  );
  return { sent, stay, wait: (ms: number) => (at += ms) };
}

describe("the stays on a short in an embed", () => {
  it("measures on after the tab was hidden while the video went on playing", () => {
    const { sent, stay, wait } = setup();
    stay.moves(true);
    wait(300);
    stay.leave();
    wait(5000);
    stay.comeBack();
    wait(2000);
    stay.leave();
    // The time behind another tab is nobody's watching.
    expect(sent).toEqual([
      { watchedMs: 300, completions: 0 },
      { watchedMs: 2000, completions: 0 },
    ]);
  });

  it("does not start by itself for a short that was paused, or that ended out of sight", () => {
    const { sent, stay, wait } = setup();
    stay.moves(true);
    wait(1000);
    stay.leave();
    wait(1000);
    stay.complete();
    stay.comeBack();
    wait(1000);
    stay.leave();
    expect(sent).toEqual([{ watchedMs: 1000, completions: 0 }]);
  });

  it("counts nothing that starts to move out of sight until the viewer is back", () => {
    const { sent, stay, wait } = setup();
    stay.leave();
    stay.moves(true);
    wait(4000);
    stay.leave();
    expect(sent).toEqual([]);
    stay.comeBack();
    wait(1500);
    stay.leave();
    expect(sent).toEqual([{ watchedMs: 1500, completions: 0 }]);
  });
});
