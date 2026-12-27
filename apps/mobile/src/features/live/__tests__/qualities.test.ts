import { qualitiesOf, readQualities } from "../qualities";

const PLAYLIST = `#EXTM3U
#EXT-X-VERSION:10
#EXT-X-MEDIA:TYPE=AUDIO,URI="s/source/audio.m3u8",GROUP-ID="audio",NAME="audio",DEFAULT=YES
#EXT-X-STREAM-INF:BANDWIDTH=400000,CODECS="avc1.42001f,opus",RESOLUTION=240x426,AUDIO="audio"
s/240p/video.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2500000,CODECS="avc1.42001f,opus",RESOLUTION=720x1280,AUDIO="audio"
s/source/video.m3u8
`;
const answering = (body: string, status = 200) =>
  jest.spyOn(globalThis, "fetch").mockResolvedValue(new Response(body, { status }));
const { signal } = new AbortController();

afterEach(() => jest.restoreAllMocks());

test("a playlist's qualities, the best first, also of a stream held upright", async () => {
  answering(PLAYLIST);
  expect(await readQualities("https://a.test/index.m3u8", signal)).toEqual([
    { width: 720, height: 1280 },
    { width: 240, height: 426 },
  ]);
});

test("a stream's first moments: a playlist without the picture's size, or none", async () => {
  answering(PLAYLIST.replaceAll(/RESOLUTION=[^,]*,/g, ""));
  expect(await readQualities("https://a.test/index.m3u8", signal)).toEqual([]);
  answering("", 404);
  expect(await readQualities("https://a.test/index.m3u8", signal)).toEqual([]);
});

test("one size is listed once, and one that is not known is not", () => {
  expect(
    qualitiesOf([
      { width: 0, height: 0 },
      { width: 640, height: 360 },
      { width: 640, height: 360 },
    ]),
  ).toEqual([{ width: 640, height: 360 }]);
});
