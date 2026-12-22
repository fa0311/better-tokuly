import {
  MutationObserver,
  type MutationObserverOptions,
  onlineManager,
} from "@tanstack/query-core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { type Ownership, pageOwner, WriteClient } from "./writes";

/** Who is signed in now. */
let active: string;
let client: WriteClient;

const ownerNow = (): Ownership => {
  const account = active;
  const isActive = () => account === active;
  return { maySend: isActive, mayHear: isActive };
};

/** A screen with one kind of write; `draw` draws it again, as `useMutation` does. */
function screen<T>(options: MutationObserverOptions<unknown, Error, T, unknown>) {
  const observer = new MutationObserver<unknown, Error, T, unknown>(client, options);
  observer.subscribe(() => {});
  return {
    tap: (variables: T) => observer.mutate(variables).catch((error: unknown) => error),
    draw: () => observer.setOptions({ ...options }),
    observer,
  };
}

/** A request whose answer comes when the test says so. */
function request() {
  const answers: { resolve(value: unknown): void; reject(error: Error): void }[] = [];
  const send = vi.fn(
    (_asked: unknown) =>
      new Promise((resolve, reject) => {
        answers.push({ resolve, reject });
      }),
  );
  return { send, answers };
}

beforeEach(() => {
  active = "ana";
  client = new WriteClient(ownerNow, { defaultOptions: { mutations: { retry: false } } });
  client.mount();
});
afterEach(() => {
  onlineManager.setOnline(true);
  client.unmount();
  client.clear();
});

it("is sent at once or fails offline, and is not sent when the network is back", async () => {
  onlineManager.setOnline(false);
  const send = vi.fn(async () => {
    throw new Error("no network");
  });
  const onError = vi.fn();
  // Even when a screen asks to wait.
  const like = screen({ mutationFn: send, onError, networkMode: "online" });
  expect(await like.tap("post")).toEqual(new Error("no network"));
  expect(onError).toHaveBeenCalledTimes(1);
  expect(like.observer.getCurrentResult()).toMatchObject({ isPaused: false, isError: true });

  onlineManager.setOnline(true);
  await client.resumePausedMutations();
  expect(send).toHaveBeenCalledTimes(1);
});

it("is not sent once another account is in use, and lets go of what it holds", async () => {
  const first = request();
  const [onSuccess, onError, onSettled] = [vi.fn(), vi.fn(), vi.fn()];
  const follow = screen({
    mutationFn: first.send,
    scope: { id: "follow" },
    onSuccess,
    onError,
    onSettled,
  });
  const one = follow.tap("bob");
  // Another person: it waits for its turn (`scope`).
  const two = follow.tap("cat");
  await vi.waitFor(() => expect(first.send).toHaveBeenCalledTimes(1));

  active = "ben";
  first.answers[0]?.resolve("followed");
  await Promise.all([one, two]);
  expect(first.send).toHaveBeenCalledTimes(1);
  expect(onSuccess).not.toHaveBeenCalled();
  expect(onError).not.toHaveBeenCalled();
  expect(onSettled).toHaveBeenCalledTimes(2);
  expect(client.isMutating()).toBe(0);
});

it("tells a refusal only to the account it was made as", async () => {
  const { send, answers } = request();
  const onError = vi.fn();
  const remove = screen({ mutationFn: send, onError });
  const tapped = remove.tap("note");
  await vi.waitFor(() => expect(send).toHaveBeenCalled());
  active = "ben";
  answers[0]?.reject(new Error("not yours"));
  expect(await tapped).toBeUndefined();
  expect(onError).not.toHaveBeenCalled();
});

it("does not try again as another account", async () => {
  const send = vi.fn(async () => {
    active = "ben";
    throw new Error("busy");
  });
  const block = screen({ mutationFn: send, retry: 3, retryDelay: 0 });
  await block.tap("bob");
  expect(send).toHaveBeenCalledTimes(1);

  active = "ana";
  let tries = 0;
  const later = vi.fn(async () => {
    if (++tries === 1) {
      setTimeout(() => {
        active = "ben";
      }, 0);
      throw new Error("busy");
    }
    return "blocked";
  });
  const onSuccess = vi.fn();
  await screen({ mutationFn: later, retry: 3, retryDelay: 20, onSuccess }).tap("bob");
  expect(later).toHaveBeenCalledTimes(1);
  expect(onSuccess).not.toHaveBeenCalled();
});

it("sends a second tap that came before the screen was drawn again only once", async () => {
  const { send, answers } = request();
  const [onMutate, onSuccess] = [vi.fn(() => "before"), vi.fn()];
  const buy = screen({ mutationFn: send, onMutate, onSuccess });
  const taps = [buy.tap({ coins: 100 }), buy.tap({ coins: 100 })];
  await vi.waitFor(() => expect(send).toHaveBeenCalled());
  answers[0]?.resolve("bought");
  expect(await Promise.all(taps)).toEqual(["bought", "bought"]);
  expect(send).toHaveBeenCalledTimes(1);
  expect(onMutate).toHaveBeenCalledTimes(1);
  expect(onSuccess).toHaveBeenCalledTimes(1);

  // Asked again when it is over: meant.
  const again = buy.tap({ coins: 100 });
  await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2));
  answers[1]?.resolve("bought");
  await again;
});

it("fails a repeated tap with the one it repeats, and says so once", async () => {
  const { send, answers } = request();
  const onError = vi.fn();
  const buy = screen({ mutationFn: send, onError });
  const taps = [buy.tap("a"), buy.tap("a")];
  await vi.waitFor(() => expect(send).toHaveBeenCalled());
  answers[0]?.reject(new Error("refused"));
  expect(await Promise.all(taps)).toEqual([new Error("refused"), new Error("refused")]);
  expect(onError).toHaveBeenCalledTimes(1);
});

it("sends different things, and the same thing asked of a screen that shows the first one", async () => {
  const send = vi.fn(async (_on: boolean) => "saved");
  const setting = screen({ mutationFn: send });
  await Promise.all([setting.tap(true), setting.tap(false)]);
  expect(send).toHaveBeenCalledTimes(2);

  const first = setting.tap(true);
  setting.draw();
  await Promise.all([first, setting.tap(true)]);
  expect(send).toHaveBeenCalledTimes(4);
});

it("sends the same thing asked again of a screen whose options were kept (React Compiler)", async () => {
  const { send, answers } = request();
  const comment = screen({ mutationFn: send });
  const first = comment.tap("nice");
  // The screen was told and drawn, without new options.
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const second = comment.tap("nice");
  await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2));
  for (const { resolve } of answers) resolve("sent");
  await Promise.all([first, second]);
});

it("knows whose a page is", () => {
  let account: string | null | undefined = "ana";
  const ofAna = pageOwner(() => account);
  account = null;
  expect([ofAna.maySend(), ofAna.mayHear()]).toEqual([false, true]);
  account = "ben";
  expect([ofAna.maySend(), ofAna.mayHear()]).toEqual([false, false]);
});

it("keeps the account and the outcome of a write whose screen was drawn again", async () => {
  const { send, answers } = request();
  const onSuccess = vi.fn();
  const like = screen({ mutationFn: send, onSuccess });
  const tapped = like.tap("post");
  like.draw();
  await vi.waitFor(() => expect(send).toHaveBeenCalled());
  answers[0]?.resolve("liked");
  expect(await tapped).toBe("liked");
  expect(onSuccess).toHaveBeenCalledTimes(1);
});
