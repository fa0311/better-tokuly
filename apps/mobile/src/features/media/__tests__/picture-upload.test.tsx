import { act, render, screen } from "@testing-library/react-native";
import { create, media } from "@tokuly/api";
import { uploadPicked } from "#/features/media/upload";
import type { Account } from "#/features/session/account";
import { usePictureUpload } from "../picture-upload";

jest.mock("#/features/media/upload", () => ({ uploadPicked: jest.fn() }));
let mockActive = true;
jest.mock("#/features/session/account", () => ({ isActive: () => mockActive }));

type Options = NonNullable<Parameters<typeof uploadPicked>[3]>;
interface Sent {
  options: Options;
  ready(): void;
  fail(): void;
}
/** The uploads asked for, each answered by the test. */
let sent: Sent[];
let picture: ReturnType<typeof usePictureUpload>;
const refused = jest.fn();

function Field() {
  picture = usePictureUpload({
    purpose: media.AssetPurpose.AVATAR,
    namespace: "chat",
    onRefused: refused,
  });
  return picture.veil;
}
const account = { api: {} } as Account;
const send = (uri: string) => picture.send({ uri, name: "a.png" }, account);

beforeEach(() => {
  sent = [];
  mockActive = true;
  refused.mockReset();
  jest.mocked(uploadPicked).mockImplementation(
    (_account, _purpose, _file, options = {}) =>
      new Promise((resolve, reject) => {
        const id = `asset-${sent.length + 1}`;
        sent.push({
          options,
          ready: () => resolve(create(media.AssetSchema, { id })),
          fail: () => reject(new Error("no")),
        });
      }),
  );
});

it("says how far the picture is until it can be used", async () => {
  await render(<Field />);
  expect(picture.busy).toBe(false);
  let answer: ReturnType<typeof send> | undefined;
  await act(async () => {
    answer = send("file:///a.png");
  });
  expect(picture.sending).toBe("file:///a.png");
  expect(screen.getByTestId("upload-veil-uploading")).toBeOnTheScreen();
  await act(async () =>
    sent[0]?.options.onUpdate?.(
      create(media.AssetSchema, {
        status: media.AssetStatus.PROCESSING,
        check: media.AssetCheck.WAITING,
      }),
    ),
  );
  expect(screen.getByTestId("upload-veil-checking")).toBeOnTheScreen();
  await act(async () => sent[0]?.ready());
  expect(await answer).toMatchObject({ asset: { id: "asset-1" }, uri: "file:///a.png" });
  expect(picture.busy).toBe(false);
});

it("uses only the last picture that was picked", async () => {
  await render(<Field />);
  let first: ReturnType<typeof send> | undefined;
  await act(async () => {
    first = send("file:///a.png");
  });
  await act(async () => void send("file:///b.png"));
  expect(sent[0]?.options.signal?.aborted).toBe(true);
  await act(async () => sent[0]?.ready());
  expect(await first).toBeUndefined();
  expect(picture.sending).toBe("file:///b.png");
});

it("tells why a picture was refused, and is free for another", async () => {
  await render(<Field />);
  await act(async () => void send("file:///a.png"));
  await act(async () => sent[0]?.fail());
  expect(refused).toHaveBeenCalledTimes(1);
  expect(picture.busy).toBe(false);
});

it("gives nothing to a form whose account was switched, or that was left", async () => {
  const { unmount } = await render(<Field />);
  let answer: ReturnType<typeof send> | undefined;
  await act(async () => {
    answer = send("file:///a.png");
  });
  mockActive = false;
  await act(async () => sent[0]?.ready());
  expect(await answer).toBeUndefined();
  mockActive = true;
  await act(async () => void send("file:///b.png"));
  await unmount();
  expect(sent[1]?.options.signal?.aborted).toBe(true);
});
