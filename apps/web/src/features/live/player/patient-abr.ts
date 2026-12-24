import type Hls from "hls.js";
import type { Events, FragLoadingData } from "hls.js";

/** How often the part that loads is looked at. */
const LOOK_MS = 50;

/**
 * hls.js's choice of the quality, for a stream whose server holds a request
 * back until the part it asks for exists (Low-Latency HLS).
 *
 * hls.js gives a part up when it loads too slowly, and goes to the lowest
 * quality. It counts from the request, so the wait for a part that does not
 * exist yet makes it judge the connection by the first bytes that arrive: now
 * and then a fast one fell to the lowest quality for a few seconds. Here a
 * part is watched from when it has been arriving for half of its length.
 */
export function patientAbr({ DefaultConfig }: Pick<typeof Hls, "DefaultConfig">) {
  return class PatientAbr extends DefaultConfig.abrController {
    private arriving: ReturnType<typeof setInterval> | undefined;

    protected override onFragLoading(event: Events.FRAG_LOADING, data: FragLoadingData) {
      super.onFragLoading(event, data);
      const { part } = data;
      if (!part) return;
      this.clearTimer();
      this.arriving = setInterval(() => {
        const { first } = part.stats.loading;
        if (first && performance.now() - first >= part.duration * 500) {
          clearInterval(this.arriving);
          super.onFragLoading(event, data);
        }
      }, LOOK_MS);
    }

    /** Called when the part has loaded, is given up or the player goes. */
    override clearTimer() {
      clearInterval(this.arriving);
      super.clearTimer();
    }
  };
}
