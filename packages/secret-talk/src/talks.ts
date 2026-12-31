/**
 * An account's secret talks on one device: the engine bound to the server's clients and to the
 * app's store, and what the screens read of it. Each app makes one for the account signed in, with
 * its own storage, and only when a secret talk is opened or changes: this file brings the
 * cryptography with it.
 */
import { type chat, errorReason, fromDate } from "@tokuly/api";
import { pendingId, personId } from "@tokuly/core/chat";
import type { ClientSource } from "@tokuly/core/query";
import { uploadsOf } from "./client";
import {
  type Claimed,
  type MessagePage,
  type Opened,
  type People,
  type Plain,
  type SafetyComparison,
  type SecretApi,
  SecretApiError,
  SecretEngine,
  type TalkDevices,
  type When,
  type WireMessage,
} from "./engine";
import type { DecryptedFile } from "./evidence";
import {
  type FileDesk,
  type PreparedFile,
  type SealedFile,
  type StoredBytes,
  sealFile,
  UnreadableFile,
} from "./files";
import { namesIn } from "./name";
import type { ExternalPart, Payload } from "./payload";
import { Refusal } from "./refusal";
import type { SafetyNumber } from "./safety";
import { type FileRef, ShownFiles } from "./shown-files";
import type { SecretState, TalkStatus } from "./state";
import type { DeviceStore } from "./store";
import {
  dropWaiting,
  keepWaiting,
  listWaiting,
  noteWaiting,
  plainOf,
  type Waiting,
} from "./waiting";

export interface TalksOptions<Stored extends StoredBytes = StoredBytes> {
  /** The signed-in account. */
  userId: string;
  /** The session it is signed in with here, which the device goes with. */
  sessionId: string;
  talks: ClientSource<typeof chat.SecretTalkService>;
  messages: ClientSource<typeof chat.MessageService>;
  openStore(): DeviceStore;
  /** Runs work alone where several of the account's pages share the store. */
  lock?: <T>(work: () => Promise<T>) => Promise<T>;
  /** Changes the state the screens read. */
  change(update: (state: SecretState) => Partial<SecretState>): void;
  files: {
    desk: FileDesk<Stored>;
    /** The bytes at an address; rejects with an `UnreadableFile` when there are none. */
    download(url: string): Promise<StoredBytes>;
    /**
     * Puts a decrypted file where the screens can read it, until it is let go. The stream fails when
     * the file is not what its message says, also at its end: then nothing of it stays.
     */
    address(content: ReadableStream<Uint8Array>, part: ExternalPart): Promise<string>;
    release(address: string): void;
  };
}

/** How often a device that stays open looks after its KeyPackages. */
const PREPARE_EVERY_MS = 24 * 3600 * 1000;

/** Server errors as the engine reads them: by reason, the original's words kept. */
async function call<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    const reason = errorReason(error);
    if (reason) throw new SecretApiError(reason, error instanceof Error ? error.message : reason);
    throw error;
  }
}

/** An error of the engine as the screens read refusals. */
const refusal = (error: unknown) =>
  error instanceof SecretApiError ? new Refusal(error.reason, error.message) : error;

function wire(message: chat.Message): WireMessage {
  return {
    id: message.id,
    seq: Number(message.seq),
    senderId: personId(message.sender) ?? "",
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

/** The server as the engine sees it; `sent` gets each stored message as the server answered. */
function serverApi(
  { talks, messages, files }: Pick<TalksOptions, "talks" | "messages" | "files">,
  sent: Map<string, chat.Message>,
): SecretApi {
  return {
    registerDevice: (signatureKey) =>
      call(async () => (await talks().registerDevice({ signatureKey })).device?.id ?? ""),
    listDevices: () =>
      call(async () =>
        (await talks().listDevices({})).devices.map((d) => ({ id: d.id, session: d.sessionId })),
      ),
    uploadKeyPackages: (deviceId, keyPackages, replace) =>
      call(
        async () =>
          (
            await talks().uploadKeyPackages({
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
        const group = await talks().getGroup({ conversationId });
        return {
          epoch: Number(group.epoch),
          open: group.open,
          nameDigest: group.nameDigest,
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
        (await talks().listDeviceKeys({ conversationId, deviceIds })).keys.map((key) => ({
          deviceId: key.deviceId,
          userId: key.userId,
          signatureKey: key.signatureKey,
        })),
      ),
    claimKeyPackages: (conversationId, deviceId, deviceIds) =>
      call(async () =>
        (await talks().claimKeyPackages({ conversationId, deviceId, deviceIds })).keyPackages.map(
          (kp): Claimed => ({
            deviceId: kp.deviceId,
            keyPackageId: kp.keyPackageId,
            keyPackage: kp.keyPackage,
          }),
        ),
      ),
    commit: (conversationId, deviceId, { epoch, ...commit }) =>
      call(async () =>
        Number(
          (await talks().commit({ conversationId, deviceId, epoch: BigInt(epoch), ...commit }))
            .epoch,
        ),
      ),
    reportEpoch: (conversationId, deviceId, epoch) =>
      call(async () => {
        await talks().reportEpoch({ conversationId, deviceId, epoch: BigInt(epoch) });
      }),
    listCommits: (conversationId, fromEpoch) =>
      call(async () =>
        (await talks().listCommits({ conversationId, fromEpoch: BigInt(fromEpoch) })).commits.map(
          (c) => ({
            epoch: Number(c.epoch),
            commit: c.commit,
            restart: c.restart,
            deviceId: c.deviceId,
            deviceIds: c.deviceIds,
            nameDigest: c.nameDigest,
          }),
        ),
      ),
    listWelcomes: (deviceId) =>
      call(async () =>
        (await talks().listWelcomes({ deviceId })).welcomes.map((w) => ({
          conversationId: w.conversationId,
          epoch: Number(w.epoch),
          keyPackageId: w.keyPackageId,
          welcome: w.welcome,
        })),
      ),
    deleteWelcome: (deviceId, conversationId) =>
      call(async () => {
        await talks().deleteWelcome({ deviceId, conversationId });
      }),
    sendEncrypted: (conversationId, clientId, deviceId, epoch, ciphertext, control, assetIds) =>
      call(async () => {
        const { message } = await talks().sendEncrypted({
          conversationId,
          clientId,
          deviceId,
          epoch: BigInt(epoch),
          ciphertext,
          control,
          attachmentAssetIds: assetIds,
        });
        if (!message) throw new Error("no message in the answer");
        sent.set(message.id, message);
        return wire(message);
      }),
    locateFiles: (messageId) =>
      call(async () =>
        (await talks().getEncryptedAttachments({ messageId })).attachments.map((found) => ({
          assetId: found.assetId,
          url: found.url,
          size: Number(found.sizeBytes),
        })),
      ),
    download: files.download,
    listUnsent: (conversationId, after) =>
      call(async () => {
        const page = await talks().listUnsent({ conversationId, after: BigInt(after) });
        return { messageIds: page.messageIds, last: Number(page.last), hasMore: page.hasMore };
      }),
    listMessages: (conversationId, position, limit) =>
      call(async (): Promise<MessagePage> => {
        const page = await messages().listMessages({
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
}

export class SecretTalks<Stored extends StoredBytes = StoredBytes> {
  private open:
    | { engine: Promise<SecretEngine>; store: DeviceStore; preparedAt: number }
    | undefined;
  private closed = false;
  /** The messages the engine sent, as the server answered, for the timeline. */
  private readonly sent = new Map<string, chat.Message>();
  /** Talks synced here with whose they are, so events can sync them again. */
  private readonly people = new Map<string, People>();
  /** Talks whose kept messages the screens were given. */
  private readonly shown = new Set<string>();
  /** Syncs running, and which other was asked for meanwhile. */
  private readonly running = new Map<string, { again?: When }>();
  /** Talks this device changes the group of when its turn comes, if nobody has by then. */
  private readonly turns = new Map<string, { at: number; timer: ReturnType<typeof setTimeout> }>();

  private readonly files: ShownFiles;

  constructor(private readonly options: TalksOptions<Stored>) {
    this.files = new ShownFiles({
      open: async ({ conversationId, messageId, assetId }) =>
        (await this.engine()).file(conversationId, messageId, assetId),
      address: options.files.address,
      release: options.files.release,
      change: (update) => this.change(update),
    });
  }

  /** Brings a talk up to date; how far it is stands in the state. */
  async sync(conversationId: string, people: People, when: When = "now"): Promise<void> {
    this.people.set(conversationId, people);
    // A sync in turn leaves the turn already waited for: in a busy talk it would never come.
    if (when === "now") this.endTurn(conversationId);
    const busy = this.running.get(conversationId);
    if (busy) {
      if (busy.again !== "now") busy.again = when;
      return;
    }
    const state: { again?: When } = { again: when };
    this.running.set(conversationId, state);
    try {
      const engine = await this.device();
      if (!this.shown.has(conversationId)) {
        this.setStatus(conversationId, "loading");
        // What was unsent goes before anything is shown, so no reply quotes it for a moment. When the
        // server does not answer, the sync below says so.
        await engine.forgetUnsent(conversationId).catch(() => {});
        const devices = await engine.devices(conversationId);
        if (devices) this.publishDevices(conversationId, devices);
        const read = await engine.read(conversationId);
        this.publish(conversationId, [...read.entries()], []);
        this.shown.add(conversationId);
      }
      while (state.again) {
        const next = state.again;
        state.again = undefined;
        this.setStatus(conversationId, await engine.sync(conversationId, people, next));
      }
    } catch (error) {
      // Closed, or left meanwhile.
      if (this.closed || !this.people.has(conversationId)) return;
      console.error("secret talk: sync failed", error);
      this.setStatus(conversationId, "failed");
    } finally {
      this.running.delete(conversationId);
    }
  }

  /** Something changed on the server: syncs a talk that was synced here before. */
  syncAgain(conversationId: string, when: When = "inTurn"): void {
    if (this.people.has(conversationId))
      void this.sync(conversationId, this.people.get(conversationId), when);
  }

  /** The person is in the talk no more: this device can read nothing of what is said from now on. */
  async left(conversationId: string): Promise<void> {
    this.people.delete(conversationId);
    this.endTurn(conversationId);
    await (await this.engine()).left(conversationId);
  }

  /**
   * The connection is back: what came while it was down was announced to nobody, so every talk
   * synced here before is brought up to date.
   */
  resynchronize(): void {
    for (const conversationId of this.people.keys()) this.syncAgain(conversationId);
    this.files.retryAll();
  }

  /** Gives a group a name; rejects with a `Refusal`. */
  async rename(conversationId: string, name: string): Promise<void> {
    this.people.set(conversationId, undefined);
    try {
      await (await this.device()).rename(conversationId, name);
    } catch (error) {
      throw refusal(error);
    }
  }

  /** What the groups are called, as this device keeps it. */
  async names(): Promise<Record<string, string>> {
    await this.engine();
    return this.open ? namesIn(this.open.store) : {};
  }

  /** Messages were unsent: what they said leaves this device, whether the talk was opened or not. */
  async forget(conversationId: string, messageIds: string[]): Promise<void> {
    await (await this.engine()).forget(conversationId, messageIds);
  }

  /** The safety number with another person of the talk on this device; `undefined` while there is none. */
  async safety(conversationId: string, person: string): Promise<SafetyNumber | undefined> {
    return (await this.engine()).safety(conversationId, person);
  }

  /** Compares another phone's code with this one's; the same is noted in the talk's devices. */
  async compare(conversationId: string, scanned: string): Promise<SafetyComparison> {
    return (await this.engine()).compare(conversationId, scanned);
  }

  /** A file of a message is on the screen until `hideFile`; how far it is stands in the state. */
  showFile(ref: FileRef): Promise<string | undefined> {
    return this.closed ? Promise.resolve(undefined) : this.files.show(ref);
  }

  hideFile(ref: FileRef): void {
    this.files.hide(ref);
  }

  /** Lets go of the decrypted files nothing shows; the encrypted store still has them. */
  dropHiddenFiles(): void {
    this.files.dropHidden();
  }

  retryFile(ref: FileRef): Promise<string | undefined> {
    return this.closed ? Promise.resolve(undefined) : this.files.retry(ref);
  }

  /**
   * A file of a message, decrypted to where the platform keeps files, for whoever asked: it is not put
   * on the screen, and whoever asked discards it. None when there is none to have, which may only
   * show at its last byte; another failure may pass.
   */
  async readFile({
    conversationId,
    messageId,
    assetId,
  }: FileRef): Promise<DecryptedFile<Stored> | undefined> {
    const engine = await this.engine();
    try {
      const { content, part } = await engine.file(conversationId, messageId, assetId);
      return { content: await this.options.files.desk.store(content), part };
    } catch (error) {
      if (error instanceof UnreadableFile) return undefined;
      throw error;
    }
  }

  /** What a message and its edits say, for a report of it (`SecretEngine.opened`). */
  async opened(conversationId: string, messageId: string): Promise<Opened[]> {
    return (await this.engine()).opened(conversationId, messageId);
  }

  /** Encrypts a file and its preview, to be uploaded. */
  sealFile(file: PreparedFile, limit: number): Promise<SealedFile<Stored>> {
    return sealFile(file, this.options.files.desk, limit);
  }

  /**
   * Encrypts and sends; resolves with the message as the server stored it. `files` are those the
   * payload names, as they were uploaded.
   */
  async send(
    conversationId: string,
    people: People,
    clientId: string,
    payload: Payload,
    files: readonly SealedFile[] = [],
  ): Promise<chat.Message> {
    this.people.set(conversationId, people);
    const engine = await this.device();
    try {
      const uploads = files.flatMap(uploadsOf);
      const message = await engine.send(
        conversationId,
        people,
        clientId,
        payload,
        uploads.map(({ assetId = "", bytes }) => [assetId, bytes]),
      );
      // The pictures its message shows at once are there with it.
      for (const { preview } of files)
        if (preview?.assetId && !this.closed)
          await this.files.remember({
            conversationId,
            messageId: message.id,
            assetId: preview.assetId,
          });
      const stored = this.sent.get(message.id);
      this.sent.delete(message.id);
      if (this.shown.has(conversationId)) this.publish(conversationId, [], [pendingId(clientId)]);
      if (!stored) throw new Error("the sent message went missing");
      return stored;
    } catch (error) {
      throw refusal(error);
    }
  }

  /** Keeps a message on its way, until it is sent or given up; answers with its files, which the store has now. */
  async keepWaiting<Item>(waiting: Waiting<Item, Stored>): Promise<SealedFile<Stored>[]> {
    const { userId } = this.options;
    const files = await keepWaiting(await this.store(), waiting, userId);
    this.publishWaiting({ ...waiting, files });
    return files;
  }

  /** Keeps how far a message on its way is. */
  async noteWaiting<Item>(waiting: Waiting<Item, Stored>): Promise<void> {
    await noteWaiting(await this.store(), waiting);
  }

  /** The messages an earlier run of the app left on their way. */
  async waiting<Item>(): Promise<Waiting<Item, Stored>[]> {
    const found = await listWaiting<Item, Stored>(await this.store());
    for (const waiting of found) this.publishWaiting(waiting);
    return found;
  }

  /** A message on its way is given up. */
  async dropWaiting(conversationId: string, clientId: string): Promise<void> {
    await dropWaiting(await this.store(), conversationId, clientId);
    if (this.shown.has(conversationId)) this.publish(conversationId, [], [pendingId(clientId)]);
  }

  /** Lets go of the store, so it can be deleted. Nothing is shown or kept from here on. */
  async close(): Promise<void> {
    this.files.close();
    this.closed = true;
    for (const conversationId of this.turns.keys()) this.endTurn(conversationId);
    const held = this.open;
    this.open = undefined;
    await held?.store.close();
  }

  /** Its bubble is drawn from what the state says of its files; a talk not opened yet reads that later. */
  private publishWaiting(waiting: Waiting<unknown, Stored>): void {
    if (!this.shown.has(waiting.conversationId)) return;
    const plain = plainOf(waiting, this.options.userId);
    if (plain) this.publish(waiting.conversationId, [[pendingId(waiting.clientId), plain]], []);
  }

  /** What the engine keeps things in. */
  private async store(): Promise<DeviceStore> {
    await this.engine();
    if (!this.open) throw new Error("the account's secret talks are closed");
    return this.open.store;
  }

  private engine(): Promise<SecretEngine> {
    if (this.closed) return Promise.reject(new Error("the account's secret talks are closed"));
    if (this.open && !this.open.store.broken) return this.open.engine;
    void this.open?.store.close();
    const store = this.options.openStore();
    const engine = SecretEngine.create({
      api: serverApi(this.options, this.sent),
      store,
      desk: this.options.files.desk,
      userId: this.options.userId,
      sessionId: this.options.sessionId,
      lock: this.options.lock,
      onPlain: (conversationId, puts, removed) => this.publish(conversationId, puts, removed),
      onName: (conversationId, name) => this.publishName(conversationId, name),
      onDevices: (conversationId, devices) => this.publishDevices(conversationId, devices),
      onTurn: (conversationId, inMs) => this.waitTurn(conversationId, inMs),
    });
    this.open = { engine, store, preparedAt: 0 };
    // An engine that could not start is made anew on the next try.
    engine.catch(() => {
      if (this.open?.engine === engine) this.open = undefined;
    });
    return engine;
  }

  /** The engine for taking part in talks: this is a device from here on, with KeyPackages to be added by. */
  private device(): Promise<SecretEngine> {
    const engine = this.engine();
    // Topping up and replacing KeyPackages is not urgent; a failure is tried again next time.
    const held = this.open;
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

  private waitTurn(conversationId: string, inMs: number): void {
    if (this.closed) return;
    const at = Date.now() + inMs;
    if ((this.turns.get(conversationId)?.at ?? Number.POSITIVE_INFINITY) <= at) return;
    this.endTurn(conversationId);
    const timer = setTimeout(() => this.syncAgain(conversationId, "now"), inMs);
    this.turns.set(conversationId, { at, timer });
  }

  private endTurn(conversationId: string): void {
    clearTimeout(this.turns.get(conversationId)?.timer);
    this.turns.delete(conversationId);
  }

  private change(update: (state: SecretState) => Partial<SecretState>): void {
    if (!this.closed) this.options.change(update);
  }

  private publish(conversationId: string, puts: Array<[string, Plain]>, removed: string[]): void {
    this.files.forget(removed);
    this.change((state) => {
      const next = { ...(state.plain[conversationId] ?? {}) };
      for (const [id, plain] of puts) next[id] = plain;
      for (const id of removed) delete next[id];
      return { plain: { ...state.plain, [conversationId]: next } };
    });
  }

  private publishName(conversationId: string, name: string | undefined): void {
    this.change((state) => {
      const { [conversationId]: _before, ...names } = state.names;
      return { names: name === undefined ? names : { ...names, [conversationId]: name } };
    });
  }

  private publishDevices(conversationId: string, devices: TalkDevices): void {
    this.change((state) => ({ devices: { ...state.devices, [conversationId]: devices } }));
  }

  private setStatus(conversationId: string, status: TalkStatus): void {
    this.change((state) => ({ status: { ...state.status, [conversationId]: status } }));
  }
}
