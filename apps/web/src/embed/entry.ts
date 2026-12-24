import { loadNow } from "#/lib/load-module";
import { GIVEN_ID, type Given } from "./given";
import { RpcError, rpc } from "./rpc";

/**
 * All that runs in an embed until somebody plays it: the press on play, the player's code as soon as
 * somebody goes for it, and whether a stream has started or ended since the page was drawn. A page with
 * twenty embeds in it loads twenty pictures and this, not twenty players.
 */
const given: Given = JSON.parse(document.getElementById(GIVEN_ID)?.textContent ?? "{}");
const stage = document.getElementById("stage");
const cover = document.getElementById("cover");
const button = document.getElementById("play");

const loadPlayer = () => loadNow(() => import("./player"));

if (stage && cover && button) {
  const soon = () => void loadPlayer().catch(() => {});
  stage.addEventListener("pointerenter", soon, { once: true });
  button.addEventListener("focus", soon, { once: true });
  const notLoaded = document.getElementById("not-loaded");
  const start = () => {
    button.ariaBusy = "true";
    if (notLoaded) notLoaded.hidden = true;
    loadPlayer().then(
      ({ play }) => {
        clearInterval(watch);
        play(stage, given);
        cover.remove();
        // The keys of the player, for whoever pressed play with one.
        stage.focus({ preventScroll: true });
      },
      () => {
        button.ariaBusy = "false";
        if (notLoaded) notLoaded.hidden = false;
      },
    );
  };
  // From here on the presses are this script's; one that came before it is taken up (`page.tsx`).
  button.onclick = () => {
    if (button.ariaBusy !== "true") start();
  };
  if (button.ariaBusy === "true") start();
}

const startsAt = document.getElementById("starts-at");
if (startsAt instanceof HTMLTimeElement) {
  startsAt.textContent = new Intl.DateTimeFormat(given.language, {
    month: "short",
    day: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(startsAt.dateTime));
}

/** How often a stream nobody plays yet is looked at again, while the frame's page is on screen. */
const LOOK_MS = 60_000;
const drawn = given.stream ? "STREAM_STATUS_LIVE" : "STREAM_STATUS_UPCOMING";

async function look(): Promise<void> {
  if (document.visibilityState !== "visible") return;
  const status = await rpc("tokuly.live.v1.LiveStreamService/GetStream", {
    streamId: given.thing.id,
  }).then(
    ({ stream }) => stream?.summary?.status,
    // Gone for a visitor; anything else is made up for next time.
    (error: unknown) => (error instanceof RpcError && error.gone ? "gone" : drawn),
  );
  // The server draws what it is now.
  if (status !== drawn) window.location.reload();
}

const watch = given.thing.kind === "live" ? setInterval(() => void look(), LOOK_MS) : undefined;
