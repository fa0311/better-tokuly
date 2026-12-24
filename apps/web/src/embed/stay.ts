import { type Stay, StayMeter } from "@tokuly/core/shorts/stay";

/**
 * The stays on a short in an embed, one after the other: `send` gets each as it ends, which is when the
 * tab is hidden or the page is left. The video may go on playing in a hidden tab, so the next stay
 * starts by itself when the viewer is back: no event of the video would say so.
 */
export function stayReports(send: (stay: Stay) => void, now = () => performance.now()) {
  let meter = new StayMeter();
  let moving = false;
  let watched = true;
  return {
    /** The picture moves, or it paused or waits for data. */
    moves(moves: boolean): void {
      moving = moves;
      if (moving && watched) meter.play(now());
      else meter.pause(now());
    },
    /** It reached its end. */
    complete(): void {
      moving = false;
      meter.complete(now());
    },
    leave(): void {
      watched = false;
      const stay = meter.read(now());
      meter = new StayMeter();
      if (stay.watchedMs > 0) send(stay);
    },
    comeBack(): void {
      watched = true;
      if (moving) meter.play(now());
    },
  };
}
