// @vitest-environment jsdom
import { create, media } from "@tokuly/api";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { usePictureUpload, usePictureUploads } from "./picture-upload";
import { useAppForm } from "./ui/form";

interface Sent {
  signal: AbortSignal;
  onProgress(sent: number): void;
  onUpdate(asset: media.Asset): void;
  ready(): void;
  fail(): void;
}
/** The uploads asked for, each answered by the test. */
let sent: Sent[];
const toasts = vi.hoisted(() => [] as string[]);

vi.mock("sonner", () => ({ toast: { error: (message: string) => toasts.push(message) } }));
vi.mock("#/lib/api", () => ({ api: vi.fn() }));
vi.mock("#/lib/errors", () => ({
  detailText: () => undefined,
  errorMessage: () => "refused",
  reasonText: () => undefined,
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("#/lib/upload", () => ({
  uploadAndProcess: (_file: File, options: Omit<Sent, "ready" | "fail">) =>
    new Promise((resolve, reject) => {
      options.signal.addEventListener("abort", () => reject(options.signal.reason));
      sent.push({
        ...options,
        ready: () => resolve(create(media.AssetSchema, { id: `asset-${sent.length}` })),
        fail: () => reject(new Error("no")),
      });
    }),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const waiting = create(media.AssetSchema, {
  status: media.AssetStatus.PROCESSING,
  check: media.AssetCheck.WAITING,
});
const file = new File(["x"], "x.png", { type: "image/png" });

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  sent = [];
  toasts.length = 0;
  URL.createObjectURL = vi.fn(() => `blob:${Math.random()}`);
  URL.revokeObjectURL = vi.fn();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const stage = () =>
  container.querySelector("[data-testid=upload-veil]")?.getAttribute("data-stage") ?? null;
const submit = () => container.querySelector<HTMLButtonElement>("[type=submit]");

let one: ReturnType<typeof usePictureUpload>;
function Field() {
  one = usePictureUpload({ purpose: media.AssetPurpose.AVATAR, namespace: "chat" });
  return <div>{one.veil}</div>;
}
function Form() {
  const form = useAppForm({ defaultValues: {} });
  return (
    <form.AppForm>
      <form.Form>
        <Field />
        <form.SubmitButton>save</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}

it("says how far the picture is, that it is checked, and keeps the form until it can be used", async () => {
  act(() => root.render(<Form />));
  expect(submit()?.disabled).toBe(false);
  let answer: Promise<unknown> = Promise.resolve();
  act(() => {
    answer = one.send(file);
  });
  expect(stage()).toBe("uploading");
  expect(submit()?.disabled).toBe(true);
  act(() => sent[0]?.onProgress(1));
  expect(stage()).toBe("processing");
  act(() => sent[0]?.onUpdate(waiting));
  expect(stage()).toBe("checking");
  const url = one.sending;
  await act(async () => sent[0]?.ready());
  expect(await answer).toMatchObject({ asset: { id: "asset-1" }, url });
  expect(stage()).toBeNull();
  expect(submit()?.disabled).toBe(false);
});

it("offers no picture of an animation, which no <img> can draw", async () => {
  act(() => root.render(<Form />));
  await act(async () => void one.send(new File(["x"], "x.lottie", { type: "application/zip" })));
  expect(stage()).toBe("uploading");
  expect(one.sending).toBeUndefined();
});

it("says why it failed and lets the form go", async () => {
  act(() => root.render(<Form />));
  let answer: Promise<unknown> = Promise.resolve();
  act(() => {
    answer = one.send(file);
  });
  await act(async () => sent[0]?.fail());
  expect(await answer).toBeUndefined();
  expect(toasts).toEqual(["refused"]);
  expect(submit()?.disabled).toBe(false);
});

it("gives the upload up without a word when another is picked or the form is left", async () => {
  act(() => root.render(<Form />));
  await act(async () => void one.send(file));
  await act(async () => void one.send(file));
  expect(sent.map((upload) => upload.signal.aborted)).toEqual([true, false]);
  expect(stage()).toBe("uploading");
  await act(async () => root.render(null));
  expect(sent[1]?.signal.aborted).toBe(true);
  expect(toasts).toEqual([]);
  expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2);
});

it("keeps several pictures in their places while one of them is withheld", async () => {
  let many = undefined as unknown as ReturnType<typeof usePictureUploads>;
  function Several() {
    many = usePictureUploads({
      purpose: media.AssetPurpose.DAY_MEMO,
      namespace: "history",
      saved: [{ assetId: "saved", url: "/saved" }],
    });
    return null;
  }
  act(() => root.render(<Several />));
  await act(async () => many.add([file, file]));
  act(() => sent[0]?.onUpdate(waiting));
  await act(async () => sent[1]?.ready());
  expect(many.pictures.map((picture) => picture.state?.stage)).toEqual([
    undefined,
    "checking",
    undefined,
  ]);
  expect(many.busy).toBe(true);
  expect(many.assetIds).toEqual(["saved", "asset-2"]);
  await act(async () => many.remove(many.pictures[1]?.key ?? ""));
  expect(sent[0]?.signal.aborted).toBe(true);
  expect(many.busy).toBe(false);
});
