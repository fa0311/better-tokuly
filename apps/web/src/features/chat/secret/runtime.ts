/**
 * The secret-talk engine bound to this browser: the server's clients, an
 * IndexedDB store per account, a lock shared by the account's tabs, and the
 * `useSecret` store the screens read. Loaded lazily (see `talk.ts`).
 */
import { ConnectError, chat, type chat as chatApi, errorReason, fromDate } from "@tokuly/api";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { messageClient } from "../api";
import {
  type Claimed,
  type MessagePage,
  type Plain,
  type SecretApi,
  SecretApiError,
  SecretEngine,
  type TalkDevices,
  type WireMessage,
} from "./engine";
import { IdbStore } from "./idb";
import type { Payload } from "./payload";
import { useSecret } from "./talk";

const secretClient = () => api().service(chat.SecretTalkService);

/** Server errors as the engine reads them: by reason, the original kept as the cause. */
async function call<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    const reason = errorReason(error);
    if (reason) throw new SecretApiError(reason, error instanceof Error ? error.message : reason);
    throw error;
  }
}

function wire(message: chatApi.Message): WireMessage {
  return {
    id: message.id,
    seq: Number(message.seq),
    senderId: message.sender?.id ?? "",
    clientId: message.clientId,
    deleted: message.deleted,
    encrypted: message.encrypted && {
      ciphertext: message.encrypted.ciphertext,
      epoch: Number(message.encrypted.epoch),
      deviceId: message.encrypted.deviceId,
      control: message.encrypted.control,
    },
  };
}

/** The messages the engine sent, as the server answered, for the timeline. */
const sent = new Map<string, chatApi.Message>();

const serverApi: SecretApi = {
  registerDevice: (signatureKey) =>
    call(async () => (await secretClient().registerDevice({ signatureKey })).device?.id ?? ""),
  listDevices: () =>
    call(async () => (await secretClient().listDevices({})).devices.map((d) => d.id)),
  uploadKeyPackages: (deviceId, keyPackages, replace) =>
    call(
      async () =>
        (
          await secretClient().uploadKeyPackages({
            deviceId,
            keyPackages: keyPackages.map(({ keyPackage, expiresAt }) => ({
              keyPackage,
              expiresAt: fromDate(new Date(expiresAt)),
            })),
            replace,
          })
        ).keyPackageIds,
    ),
  getGroup: (conversationId) =>
    call(async () => {
      const group = await secretClient().getGroup({ conversationId });
      return {
        epoch: Number(group.epoch),
        open: group.open,
        devices: group.devices.map((d) => ({
          deviceId: d.deviceId,
          userId: d.userId,
          signatureKey: d.signatureKey,
          addable: d.addable,
        })),
      };
    }),
  listDeviceKeys: (conversationId, deviceIds) =>
    call(async () =>
      (await secretClient().listDeviceKeys({ conversationId, deviceIds })).keys.map((key) => ({
        deviceId: key.deviceId,
        userId: key.userId,
        signatureKey: key.signatureKey,
      })),
    ),
  claimKeyPackages: (conversationId, deviceId, deviceIds) =>
    call(async () =>
      (
        await secretClient().claimKeyPackages({ conversationId, deviceId, deviceIds })
      ).keyPackages.map(
        (kp): Claimed => ({
          deviceId: kp.deviceId,
          keyPackageId: kp.keyPackageId,
          keyPackage: kp.keyPackage,
        }),
      ),
    ),
  commit: (conversationId, deviceId, epoch, commit, welcomes) =>
    call(async () =>
      Number(
        (
          await secretClient().commit({
            conversationId,
            deviceId,
            epoch: BigInt(epoch),
            commit,
            welcomes,
          })
        ).epoch,
      ),
    ),
  reportEpoch: (conversationId, deviceId, epoch) =>
    call(async () => {
      await secretClient().reportEpoch({ conversationId, deviceId, epoch: BigInt(epoch) });
    }),
  listCommits: (conversationId, fromEpoch) =>
    call(async () =>
      (
        await secretClient().listCommits({ conversationId, fromEpoch: BigInt(fromEpoch) })
      ).commits.map((c) => ({
        epoch: Number(c.epoch),
        commit: c.commit,
      })),
    ),
  listWelcomes: (deviceId) =>
    call(async () =>
      (await secretClient().listWelcomes({ deviceId })).welcomes.map((w) => ({
        conversationId: w.conversationId,
        epoch: Number(w.epoch),
        keyPackageId: w.keyPackageId,
        welcome: w.welcome,
      })),
    ),
  deleteWelcome: (deviceId, conversationId) =>
    call(async () => {
      await secretClient().deleteWelcome({ deviceId, conversationId });
    }),
  sendEncrypted: (conversationId, clientId, deviceId, epoch, ciphertext, control) =>
    call(async () => {
      const { message } = await secretClient().sendEncrypted({
        conversationId,
        clientId,
        deviceId,
        epoch: BigInt(epoch),
        ciphertext,
        control,
      });
      if (!message) throw new Error("no message in the answer");
      sent.set(message.id, message);
      return wire(message);
    }),
  listUnsent: (conversationId, after) =>
    call(async () => {
      const page = await secretClient().listUnsent({ conversationId, after: BigInt(after) });
      return { messageIds: page.messageIds, last: Number(page.last), hasMore: page.hasMore };
    }),
  listMessages: (conversationId, position, limit) =>
    call(async (): Promise<MessagePage> => {
      const page = await messageClient().listMessages({
        conversationId,
        limit,
        position:
          position.after !== undefined
            ? { case: "after", value: position.after }
            : position.before !== undefined
              ? { case: "before", value: position.before }
              : { case: undefined },
      });
      return {
        messages: page.messages.map(wire),
        olderCursor: page.olderCursor,
        hasOlder: page.hasOlder,
        newerCursor: page.newerCursor,
        hasNewer: page.hasNewer,
      };
    }),
};

// ───────────────────────────── one engine per signed-in account ─────────────────────────────

let current:
  | { userId: string; engine: Promise<SecretEngine>; store: IdbStore; preparedAt: number }
  | undefined;

/** How often a tab that stays open looks after this browser's KeyPackages. */
const PREPARE_EVERY_MS = 24 * 3600 * 1000;

/** Runs work alone across this account's tabs, where the browser can. */
function lockFor(userId: string) {
  return <T>(work: () => Promise<T>): Promise<T> =>
    typeof navigator !== "undefined" && navigator.locks
      ? navigator.locks.request(`tokuly-secret-${userId}`, work)
      : work();
}

function publish(conversationId: string, puts: Array<[string, Plain]>, removed: string[]): void {
  useSecret.setState((state) => {
    const next = { ...(state.plain[conversationId] ?? {}) };
    for (const [id, plain] of puts) next[id] = plain;
    for (const id of removed) delete next[id];
    return { plain: { ...state.plain, [conversationId]: next } };
  });
}

function publishDevices(conversationId: string, devices: TalkDevices): void {
  useSecret.setState((state) => ({ devices: { ...state.devices, [conversationId]: devices } }));
}

function engineFor(userId: string): Promise<SecretEngine> {
  if (current?.userId === userId && !current.store.broken) return current.engine;
  void current?.store.close();
  const store = new IdbStore(userId);
  const engine = SecretEngine.create({
    api: serverApi,
    store,
    userId,
    lock: lockFor(userId),
    onPlain: publish,
    onDevices: publishDevices,
  });
  current = { userId, engine, store, preparedAt: 0 };
  // An engine that could not start (no IndexedDB here, say) is made anew on the next try.
  engine.catch(() => {
    if (current?.engine === engine) current = undefined;
  });
  return engine;
}

/** The engine for taking part in talks: this browser is a device from here on, with KeyPackages to be added by. */
function deviceFor(userId: string): Promise<SecretEngine> {
  const engine = engineFor(userId);
  // Topping up and replacing KeyPackages is not urgent; a failure is tried again next time.
  const held = current;
  if (held && Date.now() - held.preparedAt > PREPARE_EVERY_MS) {
    held.preparedAt = Date.now();
    void engine
      .then((e) => e.prepare())
      .catch(() => {
        held.preparedAt = 0;
      });
  }
  return engine;
}

function setStatus(
  conversationId: string,
  status: ReturnType<typeof useSecret.getState>["status"][string],
) {
  useSecret.setState((state) => ({ status: { ...state.status, [conversationId]: status } }));
}

/** Talks this tab syncs: members and account, so events can sync them again. */
const talks = new Map<string, { members: string[]; userId: string }>();
/** Syncs running, and whether another was asked for meanwhile. */
const running = new Map<string, { again: boolean }>();

export async function syncTalk(
  conversationId: string,
  members: string[],
  userId: string,
): Promise<void> {
  talks.set(conversationId, { members, userId });
  const busy = running.get(conversationId);
  if (busy) {
    busy.again = true;
    return;
  }
  const state = { again: false };
  running.set(conversationId, state);
  try {
    const engine = await deviceFor(userId);
    if (!useSecret.getState().plain[conversationId]) {
      setStatus(conversationId, "loading");
      // What was unsent goes before anything is shown, so no reply quotes it for a moment. When the
      // server does not answer, the sync below says so.
      await engine.forgetUnsent(conversationId).catch(() => {});
      const devices = await engine.devices(conversationId);
      if (devices) publishDevices(conversationId, devices);
      const read = await engine.read(conversationId);
      publish(conversationId, [...read.entries()], []);
    }
    do {
      state.again = false;
      setStatus(conversationId, await engine.sync(conversationId, members));
    } while (state.again);
  } catch (error) {
    console.error("secret talk: sync failed", error);
    setStatus(conversationId, "failed");
  } finally {
    running.delete(conversationId);
  }
}

/** Something changed on the server: sync a talk this tab knows again. */
export function syncAgain(conversationId: string): void {
  const talk = talks.get(conversationId);
  if (talk) void syncTalk(conversationId, talk.members, talk.userId);
}

/** Messages were unsent: what they said leaves this browser, whether the talk was opened in this tab or not. */
export async function forgetMessages(
  conversationId: string,
  messageIds: string[],
  userId: string,
): Promise<void> {
  await (await engineFor(userId)).forget(conversationId, messageIds);
}

export async function send(
  conversationId: string,
  members: string[],
  userId: string,
  clientId: string,
  payload: Payload,
): Promise<chatApi.Message> {
  talks.set(conversationId, { members, userId });
  const engine = await deviceFor(userId);
  try {
    const message = await engine.send(conversationId, members, clientId, payload);
    const stored = sent.get(message.id);
    sent.delete(message.id);
    if (!stored) throw new Error("the sent message went missing");
    return stored;
  } catch (error) {
    if (error instanceof SecretApiError && error.reason === "SECRET_TALK_NOT_READY")
      throw new Error(i18n.t("chat:secret.notReady"));
    if (error instanceof SecretApiError)
      throw new ConnectError(
        error.message,
        undefined,
        new Headers({ "x-tokuly-error": error.reason }),
      );
    throw error;
  }
}

/** Signing out: let go of the database so it can be deleted. */
export async function shutdown(): Promise<void> {
  const held = current;
  current = undefined;
  talks.clear();
  if (held) await held.store.close();
}
