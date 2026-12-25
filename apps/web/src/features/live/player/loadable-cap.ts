import type Hls from "hls.js";
import type { ErrorActionFlags, ErrorData, Events, Level, NetworkErrorAction } from "hls.js";

// `const enum`s of hls.js, whose values TypeScript lets no module compiled by itself read.
const SEND_ALTERNATE_TO_PENALTY_BOX: NetworkErrorAction.SendAlternateToPenaltyBox = 2;
const NO_FLAGS: ErrorActionFlags.None = 0;

/**
 * hls.js's limit of the quality to the size of the player, for a stream whose
 * smaller qualities can be away while the larger ones are there.
 *
 * hls.js looks for another quality only below the limit. A small player whose
 * lowest quality could not be loaded, its playlist or its pictures, had none, and
 * stopped with a fatal error.
 * Here a quality that failed does not count as one that fits, so the limit is
 * the next larger one that loads, until `errorPenaltyExpireMs` has passed.
 */
export function loadableCap({
  DefaultConfig,
  ErrorDetails,
  Events: { ERROR },
}: Pick<typeof Hls, "DefaultConfig" | "ErrorDetails" | "Events">) {
  const { capLevelController: CapLevelController } = DefaultConfig;
  if (!CapLevelController) throw new Error("This build of hls.js has no capLevelController");
  const NOT_LOADED = new Set<string>([
    ErrorDetails.LEVEL_LOAD_ERROR,
    ErrorDetails.LEVEL_LOAD_TIMEOUT,
    ErrorDetails.FRAG_LOAD_ERROR,
    ErrorDetails.FRAG_LOAD_TIMEOUT,
  ]);

  return class LoadableCap extends CapLevelController {
    private again: ReturnType<typeof setTimeout> | undefined;

    constructor(private readonly player: Hls) {
      super(player);
      // After the error controller, which has looked for another quality by now, and before the
      // level controller, which would ask for the same one again, and the end of loading.
      player.on(ERROR, this.onError, this);
    }

    override destroy() {
      clearTimeout(this.again);
      this.player.off(ERROR, this.onError, this);
      super.destroy();
    }

    /** Called with the player's size measured; measures again when a quality left out may be tried again. */
    override getMaxLevel(capLevelIndex: number): number {
      clearTimeout(this.again);
      const { levels } = this.player;
      const fitting = super.getMaxLevel(capLevelIndex);
      const loadable = levels.findIndex(
        (level, index) => index >= fitting && index <= capLevelIndex && this.penalty(level) < 0,
      );
      if (fitting < 0 || loadable < 0) return fitting;
      const wait = Math.min(...levels.slice(fitting, loadable).map((level) => this.penalty(level)));
      if (Number.isFinite(wait)) this.again = setTimeout(() => this.detectPlayerSize(), wait + 1);
      return loadable;
    }

    /** How many milliseconds a quality that failed is still left out; below 0 when it is not. */
    private penalty({ loadError, loadErrorTime }: Level): number {
      const { errorPenaltyExpireMs } = this.player.config;
      if (loadError === 0) return -1;
      if (errorPenaltyExpireMs <= 0) return Number.POSITIVE_INFINITY;
      return loadErrorTime + errorPenaltyExpireMs - performance.now();
    }

    /** A playlist or a piece of the picture could not be loaded. */
    private onError(_event: Events.ERROR, data: ErrorData) {
      const { player } = this;
      const { details, errorAction, fatal, context, frag } = data;
      if (fatal || !NOT_LOADED.has(details)) return;
      // The sound is the same one in every quality: another does not help.
      if (frag && frag.type !== "main") return;
      const failed = context?.level ?? frag?.level;
      // Tried again, or another quality below the limit was found.
      if (
        errorAction?.action !== SEND_ALTERNATE_TO_PENALTY_BOX ||
        errorAction.nextAutoLevel !== undefined
      )
        return;
      if (player.autoLevelCapping < 0) return;
      const next = this.getMaxLevel(player.levels.length - 1);
      if (next <= player.autoLevelCapping || next === failed) return;
      player.autoLevelCapping = next;
      errorAction.flags = NO_FLAGS;
      errorAction.nextAutoLevel = next;
      data.levelRetry = true;
    }
  };
}
