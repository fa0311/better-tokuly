import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react-native";
import { media } from "@tokuly/api";
import { Pressable, Text } from "react-native";
import { pickFromLibrary } from "#/features/media/pick";
import { uploadFile } from "#/features/media/upload";
import type { Account } from "#/features/session/account";
import { said } from "#/testing/overlays";
import { usePhotoUploads } from "../photos";

let mockActive: Account | null = null;
jest.mock("#/features/session/account", () => ({
  currentAccount: () => mockActive,
  isActive: (account: Account) => mockActive === account,
}));
jest.mock("#/features/media/pick", () => ({ pickFromLibrary: jest.fn() }));
jest.mock("#/features/media/upload", () => ({ uploadFile: jest.fn() }));
jest.mock("#/platform/transfer", () => ({
  keepFile: async (_key: string, uri: string) => ({ uri, size: 1 }),
  forgetFiles: jest.fn(),
}));

const account = (name: string) => ({ sessionId: name, userId: name, api: {} }) as Account;
const PHOTO = {
  uri: "file:///photo.jpg",
  kind: "image",
  name: "photo.jpg",
  contentType: "image/jpeg",
};

/** A composer's photo row: the add button, the sheet, and what went up. */
function Photos() {
  const photos = usePhotoUploads(10);
  return (
    <>
      <Pressable testID="add" onPress={photos.pick} />
      {photos.node}
      <Text testID="uploaded">{photos.assetIds.join(",")}</Text>
      <Text testID="count">{photos.photos.length}</Text>
    </>
  );
}

async function chooseFromLibrary() {
  await fireEvent.press(screen.getByTestId("add"));
  await fireEvent.press(screen.getByTestId("sheet-library"));
}

describe("the photos of a post being written", () => {
  beforeEach(() => jest.mocked(uploadFile).mockReset());

  it("go up as the account that opened the sheet, after the editor", async () => {
    const main = account("main");
    mockActive = main;
    jest.mocked(pickFromLibrary).mockResolvedValue({ media: [PHOTO] } as never);
    jest.mocked(uploadFile).mockResolvedValue({ id: "asset-1" } as never);
    await render(<Photos />);

    await chooseFromLibrary();
    expect(uploadFile).not.toHaveBeenCalled();
    await fireEvent.press(await screen.findByTestId("media-editor-skip"));
    await waitFor(() => expect(screen.getByTestId("uploaded")).toHaveTextContent("asset-1"));
    expect(jest.mocked(uploadFile).mock.calls[0]?.[0]).toBe(main);
  });

  it("are not uploaded as whoever took over while the library was open", async () => {
    const main = account("main");
    mockActive = main;
    jest.mocked(pickFromLibrary).mockImplementation(async () => {
      // Another account takes over before the picture is chosen.
      mockActive = account("ura");
      return { media: [PHOTO] } as never;
    });
    await render(<Photos />);

    await chooseFromLibrary();
    expect(screen.queryByTestId("media-editor")).toBeNull();
    expect(uploadFile).not.toHaveBeenCalled();
    expect(screen.getByTestId("count")).toHaveTextContent("0");
  });

  it("are not added when the editor is left with やめる", async () => {
    mockActive = account("main");
    jest.mocked(pickFromLibrary).mockResolvedValue({ media: [PHOTO, PHOTO] } as never);
    await render(<Photos />);

    await chooseFromLibrary();
    expect(await screen.findByText("1 / 2")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("media-editor-cancel"));
    expect(uploadFile).not.toHaveBeenCalled();
    expect(screen.getByTestId("count")).toHaveTextContent("0");
  });

  it("all go up as they are after のこりはそのまま", async () => {
    mockActive = account("main");
    jest.mocked(pickFromLibrary).mockResolvedValue({ media: [PHOTO, PHOTO, PHOTO] } as never);
    jest.mocked(uploadFile).mockResolvedValue({ id: "a" } as never);
    await render(<Photos />);

    await chooseFromLibrary();
    await fireEvent.press(await screen.findByTestId("media-editor-skip-rest"));
    await waitFor(() => expect(screen.getByTestId("count")).toHaveTextContent("3"));
  });
});

describe("a video in place of photos", () => {
  const VIDEO = {
    uri: "file:///clip.mp4",
    kind: "video" as const,
    name: "clip.mp4",
    contentType: "video/mp4",
  };
  const PICTURE = { ...PHOTO, kind: "image" as const };

  it("goes up as a note's video, alone", async () => {
    const main = account("main");
    mockActive = main;
    jest.mocked(uploadFile).mockReset();
    jest.mocked(uploadFile).mockResolvedValue({ id: "asset-v" } as never);
    const { result } = await renderHook(() => usePhotoUploads(10, { video: true }));
    await act(async () => result.current.add(main, [VIDEO, PICTURE]));
    expect(result.current.photos).toHaveLength(1);
    expect(said).toHaveBeenCalledWith("動画は1つだけ、写真とはいっしょにつけられないよ");
    expect(jest.mocked(uploadFile).mock.calls[0]?.[1]).toBe(media.AssetPurpose.NOTE_VIDEO);
    expect(result.current.full).toBe(true);
  });
});
