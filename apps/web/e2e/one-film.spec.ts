import type { Page } from "@playwright/test";
import { createChannel, createStream, goLiveFromEncoder, PUBLISHING } from "./streams";
import { expect as baseExpect, befriend, createAccount, rpc, test, withDevices } from "./support";
import { makeTestVideo, makeVideo, uploadVideoFile } from "./videos";

// One film is heard at a time (docs/develop/ui.md): a page takes its player with it.

// A video is processed and a stream goes on air before anything can be looked at.
const expect = baseExpect.configure({ timeout: 30_000 });
test.describe.configure({ timeout: 300_000 });

// Every film may start with its sound, as in the browser of somebody who watches here often.
test.use(withDevices({ args: [...PUBLISHING, "--autoplay-policy=no-user-gesture-required"] }));

declare global {
  interface Window {
    /** Every film and sound there has been in the page, also one that is no longer in it. */
    films: Set<HTMLMediaElement>;
  }
}

/** Where each film that is heard now is shown: a party's player is a video's, in its room. */
const heard = (page: Page) =>
  page.evaluate(() =>
    [...window.films]
      .filter((film) => !film.paused && !film.ended && !film.muted && film.volume > 0)
      .map((film) =>
        film.isConnected
          ? ["story-viewer", "party-room", "live-player", "video-player"].find((place) =>
              film.closest(`[data-testid="${place}"]`),
            )
          : "no page any more",
      ),
  );

test("one film is heard at a time: a video's, a party's, a stream's and a story's, each opened over each", async ({
  page,
  request,
  me,
}) => {
  const owner = await createAccount(request, "creator");
  await befriend(request, me, owner);
  await createChannel(request, owner);
  const size = { width: 320, height: 180, rate: 5 };
  // As long as all of it takes: nothing in it is over before it is looked at.
  const long = makeTestVideo("one-film", { ...size, seconds: 280 });
  const video = await makeVideo(request, owner, long, "ひとつだけ");
  // Somebody else's, which runs on whoever comes and goes.
  const parties = "tokuly.video.v1.WatchPartyService";
  const { session } = await rpc<{ session: { party: { id: string; code: string } } }>(
    request,
    `${parties}/CreateParty`,
    { videoId: video.id },
    owner,
  );
  const { id: partyId, code } = session.party;
  // Whoever is away from a party for a while has no seat any more, and would be asked at its door.
  const seated = (film: string) =>
    film === "party-room" && rpc(request, `${parties}/JoinParty`, { code }, me);
  const short = makeTestVideo("one-film-story", { ...size, seconds: 50 });
  const assetId = await uploadVideoFile(request, me, short, "ASSET_PURPOSE_STORY");
  let story = "";
  await expect(async () => {
    const made = await rpc<{ story: { id: string } }>(
      request,
      "tokuly.notes.v1.StoryService/CreateStory",
      { title: "", items: [{ assetId, caption: "" }] },
      me,
    );
    story = made.story.id;
  }).toPass({ timeout: 90_000 });
  const stream = await createStream(request, owner);
  await goLiveFromEncoder(request, owner, stream);

  // A new party stands still until its host starts it.
  await rpc(
    request,
    `${parties}/SetPartyPlayback`,
    { partyId, playing: true, positionSeconds: 0, rate: 1 },
    owner,
  );

  const films = {
    "video-player": `/watch/${video.shortId}`,
    "party-room": `/party/${code}`,
    "live-player": `/live/${stream.shortId}`,
    "story-viewer": `/stories/${story}`,
  };
  await page.addInitScript(() => {
    window.films = new Set();
    for (const event of ["play", "playing", "volumechange"])
      document.addEventListener(
        event,
        ({ target }) => target instanceof HTMLMediaElement && window.films.add(target),
        true,
      );
  });
  for (const [under, first] of Object.entries(films)) {
    await seated(under);
    await page.goto(first);
    await expect.poll(() => heard(page), under).toEqual([under]);
    for (const [over, path] of Object.entries(films)) {
      if (over === under) continue;
      await seated(over);
      // As a link inside the app opens it: the page is not loaded anew.
      await page.evaluate((to) => history.pushState({}, "", to), path);
      await expect.poll(() => heard(page), `${over} over ${under}`).toEqual([over]);
      await seated(under);
      await page.goBack();
      await expect.poll(() => heard(page), `${under} again, after ${over}`).toEqual([under]);
    }
  }
});
