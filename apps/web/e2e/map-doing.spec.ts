import { create, type DescMessage, type MessageShape, toBinary } from "@bufbuild/protobuf";
import type { Page } from "@playwright/test";
import { fromDate, social, spaces } from "@tokuly/api";
import {
  type Account,
  befriend,
  createSharingAccount,
  expect,
  rpc,
  shareLocation,
  test,
} from "./support";

// What friends do on their pins: in a room, listening to a song. Media and the music service are
// not part of these tests: the answers about them are given, everything the map makes of them is real.

const HERE = { lat: 35.6595, lng: 139.7005 };

async function answer<Desc extends DescMessage>(
  page: Page,
  procedure: string,
  schema: Desc,
  message: () => MessageShape<Desc>,
) {
  await page.route(`**/api/${procedure}*`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/proto",
      body: Buffer.from(toBinary(schema, message())),
    }),
  );
}

const summary = ({ userId, handle }: Account, displayName: string) => ({
  id: userId,
  handle,
  displayName,
});

test("friends in a room are joined on the map, a song stands on its listener's pin, and both open", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.setTimeout(90_000);
  await shareLocation(request, me);
  const names = ["Aoi", "Ren", "Mio"];
  const [aoi, ren, mio] = (await Promise.all(
    names.map((name) => createSharingAccount(request, name)),
  )) as [Account, Account, Account];
  const since = fromDate(new Date(Date.now() - 60_000));
  const spots = [
    [0.003, -0.002],
    [0.0035, 0.002],
    [-0.0005, 0.0025],
  ] as const;
  for (const [index, friend] of [aoi, ren, mio].entries()) {
    await befriend(request, me, friend);
    const [north, east] = spots[index] as readonly [number, number];
    const sample = {
      position: { lat: HERE.lat + north, lng: HERE.lng + east },
      accuracyMeters: 10,
      recordedAt: new Date().toISOString(),
    };
    await rpc(
      request,
      "tokuly.geo.v1.LocationService/ReportLocations",
      { samples: [sample] },
      friend,
    );
  }
  const spaceId = "01a2a900-0000-7000-8000-000000000001";
  await answer(
    page,
    "tokuly.spaces.v1.SpaceService/ListTogether",
    spaces.ListTogetherResponseSchema,
    () =>
      create(spaces.ListTogetherResponseSchema, {
        places: [
          {
            kind: spaces.TogetherKind.ROOM,
            id: spaceId,
            path: `/spaces/${spaceId}`,
            title: "夜ふかしラジオ",
            people: [
              { user: summary(aoi, "Aoi"), friend: true, since },
              { user: summary(ren, "Ren"), friend: true, since },
            ],
          },
        ],
      }),
  );
  await answer(
    page,
    "tokuly.social.v1.FriendService/ListFriendsPlaying",
    social.ListFriendsPlayingResponseSchema,
    () =>
      create(social.ListFriendsPlayingResponseSchema, {
        friends: [
          {
            user: summary(mio, "Mio"),
            nowPlaying: {
              title: "ライラック",
              artist: "Mrs. GREEN APPLE",
              playing: true,
              updatedAt: since,
              progressMs: 20_000,
            },
          },
        ],
      }),
  );

  await page.goto("/map");
  const pin = page.getByTestId("own-pin");
  const turnOn = page.getByTestId("sharing-notice").getByRole("button", { name: "オンにする" });
  await expect(pin.or(turnOn)).toBeVisible({ timeout: 30_000 });
  if (await turnOn.isVisible()) await turnOn.click();
  const drawn = page.getByTestId("happening");
  await expect(drawn.filter({ hasText: "夜ふかしラジオ" })).toHaveCount(2, { timeout: 30_000 });
  const song = drawn.filter({ hasText: "ライラック / Mrs. GREEN APPLE" });
  await expect(song).toHaveCount(1);
  await expect(song).toHaveAttribute("data-kind", "music");
  await page.waitForTimeout(6000);
  await page.screenshot({ path: testInfo.outputPath("doing.png") });

  await song.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/u/${mio.handle}$`));
  await page.goBack();
  await drawn.filter({ hasText: "夜ふかしラジオ" }).first().press("Enter");
  await expect(page).toHaveURL(new RegExp(`/spaces/${spaceId}$`));
});
