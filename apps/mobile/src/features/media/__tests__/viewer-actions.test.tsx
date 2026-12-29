import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, media } from "@tokuly/api";
import { NetworkError, TransferError } from "@tokuly/core/errors";
import * as Sharing from "expo-sharing";
import { askPermission } from "#/components/permission";
import { toast } from "#/components/toast";
import { fetchFile, forgetFetched, NoSpaceError } from "#/platform/fetched";
import { addToGallery } from "#/platform/gallery";
import { type MediaSaid, ViewerActions } from "../viewer-actions";

jest.mock("#/components/permission", () => ({ askPermission: jest.fn(async () => true) }));
jest.mock("#/components/toast", () => ({
  toast: Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn() }),
}));
jest.mock("#/platform/gallery", () => ({ addToGallery: jest.fn(async () => {}) }));
jest.mock("#/platform/fetched", () => ({
  NoSpaceError: class NoSpaceError extends Error {},
  fetchFile: jest.fn(async () => "file:///cache/fetched/a.webp"),
  forgetFetched: jest.fn(),
  noRoomFor: jest.fn(() => false),
}));

const photo = create(media.AttachmentSchema, {
  assetId: "a",
  kind: media.AssetKind.IMAGE,
  status: media.AssetStatus.READY,
  url: "https://media.example/a/2048.webp",
  sizeBytes: 5000n,
});
const received: MediaSaid = { from: "message", mine: false };
const show = (said = received, onBusy?: (busy: boolean) => void, shown = photo) =>
  render(<ViewerActions shown={shown} said={said} onBusy={onBusy} />);

beforeEach(() => jest.clearAllMocks());

test("a received photo is saved to the gallery once that is allowed", async () => {
  const onBusy = jest.fn();
  await show(received, onBusy);
  await fireEvent.press(screen.getByLabelText("デバイスに保存"));
  await waitFor(() => expect(toast.success).toHaveBeenCalledWith("デバイスに保存したよ！", {}));
  expect(askPermission).toHaveBeenCalledWith("savePhotos");
  expect(fetchFile).toHaveBeenCalledWith(
    photo.url,
    expect.stringMatching(/^Tokuly-\d+\.webp$/),
    5000,
  );
  expect(addToGallery).toHaveBeenCalledWith("file:///cache/fetched/a.webp");
  expect(forgetFetched).toHaveBeenCalled();
  expect(onBusy.mock.calls).toEqual([[true], [false]]);
});

test("a no to the gallery fetches nothing, and both buttons stay", async () => {
  jest.mocked(askPermission).mockResolvedValueOnce(false);
  await show();
  await fireEvent.press(screen.getByTestId("media-keep"));
  await waitFor(() =>
    expect(screen.getByTestId("media-keep").props.accessibilityState.disabled).toBe(false),
  );
  expect(fetchFile).not.toHaveBeenCalled();
  expect(toast.error).not.toHaveBeenCalled();
  expect(screen.getByTestId("media-sendOut")).toBeTruthy();
});

test("the file itself goes to the share sheet, without asking for the gallery", async () => {
  await show();
  await fireEvent.press(screen.getByLabelText("ほかのアプリに送る"));
  await waitFor(() =>
    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      "file:///cache/fetched/a.webp",
      expect.objectContaining({ mimeType: "image/webp" }),
    ),
  );
  expect(askPermission).not.toHaveBeenCalled();
});

test.each([
  [new NoSpaceError(), "デバイスの空きがたりないみたい。空きをつくってから、もう一度ためしてね"],
  [new TransferError(404), "もう見られなくなったから、保存も送るのもできないよ"],
  [new NetworkError(), expect.stringMatching(/./)],
  [new Error("?"), "うまくいかなかったよ。もう一度ためしてね"],
])("%s is said in words", async (error, words) => {
  jest.mocked(fetchFile).mockRejectedValueOnce(error);
  await show();
  await fireEvent.press(screen.getByTestId("media-keep"));
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(words));
  expect(toast.success).not.toHaveBeenCalled();
});

test("what is only to be seen, passes, or is no file has no buttons", async () => {
  const none = async (said: MediaSaid, shown = photo) => {
    await show(said, undefined, shown);
    expect(screen.queryByTestId("media-keep")).toBeNull();
    expect(screen.queryByTestId("media-sendOut")).toBeNull();
  };
  await none({ from: "story", mine: false });
  await none({ from: "moment", mine: false });
  await none({ from: "message", mine: true, passing: true });
  await none(received, create(media.AttachmentSchema, { ...photo, status: 2 }));
});
