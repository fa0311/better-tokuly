import * as mls from "ts-mls";
import { uploadsOf } from "../client";
import {
  type Claimed,
  type MessagePage,
  type NewKeyPackage,
  type People,
  type Plain,
  type SecretApi,
  SecretApiError,
  SecretEngine,
  type TakenCommit,
  type WelcomeIn,
  type When,
  type WireMessage,
} from "../engine";
import { type PreparedFile, type SealedFile, sealFile, UnreadableFile } from "../files";
import type { Payload } from "../payload";
import type { SecretStore } from "../store";
import { bytesOf, desk } from "./stores";

/** The largest file these tests send, in bytes. */
export const LIMIT = 1_000_000;

/** What stands in the clear beside an encrypted message. */
export function aadOf(ciphertext: Uint8Array): Uint8Array | undefined {
  const message = mls.decode(mls.mlsMessageDecoder, ciphertext);
  return message?.wireformat === mls.wireformats.mls_private_message
    ? message.privateMessage.authenticatedData
    : undefined;
}

/** The delivery service as the server runs it, in memory, with its rules. */
export class FakeServer {
  private devices = new Map<string, { userId: string; session: string; key: Uint8Array }>();
  /** Of every device there was. */
  private keys = new Map<string, { userId: string; key: Uint8Array }>();
  private keyPackages = new Map<string, Array<{ id: string } & NewKeyPackage>>();
  /** A server that hands out KeyPackages also after their end. */
  servesExpired = false;
  private groups = new Map<
    string,
    { epoch: number; users: string[]; open: boolean; managers: string[]; nameDigest: Uint8Array }
  >();
  private commits = new Map<string, TakenCommit[]>();
  private welcomes = new Map<string, WelcomeIn>();
  private messages = new Map<string, WireMessage[]>();
  private claims = new Map<string, number>();
  /** `<device>|<talk>` → the epoch it said it is at. */
  readonly positions = new Map<string, number>();
  private unsent = new Map<string, string[]>();
  private seq = 0;
  private ids = 0;
  /** The object store: what was uploaded, by upload. */
  readonly blobs = new Map<string, Uint8Array>();
  /** message → its uploads. */
  private attached = new Map<string, string[]>();
  /** Everything a client told the server, in every call. */
  readonly heard: unknown[] = [];
  downloads = 0;
  offline = false;

  private id(): string {
    this.ids += 1;
    return `00000000-0000-4000-8000-${this.ids.toString(16).padStart(12, "0")}`;
  }

  talk(a: string, b: string, open = true): string {
    return this.groupTalk([a, b], open);
  }

  groupTalk(users: string[], open = true): string {
    const id = this.id();
    // Whoever is named first made it.
    const managers = users.slice(0, 1);
    this.groups.set(id, { epoch: 0, users, open, managers, nameDigest: new Uint8Array() });
    this.messages.set(id, []);
    return id;
  }

  addMember(conversationId: string, userId: string): void {
    this.groups.get(conversationId)?.users.push(userId);
  }

  /** Who left or was removed: no welcome waits for their devices. */
  removeMember(conversationId: string, userId: string): void {
    const group = this.groups.get(conversationId);
    if (group) group.users = group.users.filter((user) => user !== userId);
    for (const [id, device] of this.devices)
      if (device.userId === userId) this.welcomes.delete(`${id}|${conversationId}`);
  }

  accept(conversationId: string): void {
    const group = this.groups.get(conversationId);
    if (group) group.open = true;
  }

  /** Signing out: the session's device goes. */
  signOut(session: string): void {
    for (const [id, device] of this.devices)
      if (device.session === session) this.devices.delete(id);
  }

  epoch(conversationId: string): number {
    return this.groups.get(conversationId)?.epoch ?? -1;
  }

  /** The ceiling was reached: only the newest commit is left. */
  dropOldCommits(conversationId: string): void {
    this.commits.set(conversationId, (this.commits.get(conversationId) ?? []).slice(-1));
  }

  /** KeyPackages in place of the ones a device published itself. */
  replacePackages(deviceId: string, packages: NewKeyPackage[]): string[] {
    if (packages.length)
      this.keyPackages.set(
        deviceId,
        packages.map((made) => ({ id: this.id(), ...made })),
      );
    return packages.length ? (this.keyPackages.get(deviceId) ?? []).map((kp) => kp.id) : [];
  }

  /** The server names another key for a device than it did before. */
  swapKey(userId: string, key: Uint8Array): void {
    for (const device of this.devices.values()) if (device.userId === userId) device.key = key;
  }

  /** The device's KeyPackages that can still be used. */
  usable(deviceId: string) {
    const held = this.keyPackages.get(deviceId) ?? [];
    return this.servesExpired ? held : held.filter((kp) => kp.expiresAt > Date.now());
  }

  /** The others were claimed: only the last-resort one is left. */
  keepLast(deviceId: string): string | undefined {
    const left = this.usable(deviceId).slice(-1);
    this.keyPackages.set(deviceId, left);
    return left[0]?.id;
  }

  deviceOf(session: string): string {
    return [...this.devices].find(([, d]) => d.session === session)?.[0] ?? "";
  }

  serverMessages(conversationId: string): WireMessage[] {
    return this.messages.get(conversationId) ?? [];
  }

  /** How often a call named a device the server did not know. */
  unknownDevices = 0;

  private own(userId: string, deviceId: string) {
    const device = this.devices.get(deviceId);
    if (!device || device.userId !== userId) {
      this.unknownDevices += 1;
      throw new SecretApiError("DEVICE_NOT_FOUND");
    }
    return device;
  }

  private group(conversationId: string, userId: string) {
    const group = this.groups.get(conversationId);
    if (!group?.users.includes(userId)) throw new SecretApiError("CONVERSATION_NOT_FOUND");
    return group;
  }

  /** Every one of these devices is there and a member's. */
  private ensureBelong(conversationId: string, deviceIds: string[]): void {
    const belong = new Set(this.groupDevices(conversationId).map((d) => d.deviceId));
    if (!deviceIds.every((id) => belong.has(id))) throw new SecretApiError("GROUP_CHANGED");
  }

  private groupDevices(conversationId: string) {
    const group = this.groups.get(conversationId);
    return [...this.devices.entries()]
      .filter(([, d]) => group?.users.includes(d.userId))
      .map(([deviceId, d]) => ({
        deviceId,
        userId: d.userId,
        signatureKey: d.key,
        addable: this.usable(deviceId).length > 0,
      }));
  }

  upload = async (file: PreparedFile): Promise<SealedFile> => {
    const sealed = await sealFile(file, desk, LIMIT);
    for (const upload of uploadsOf(sealed)) {
      upload.assetId = this.id();
      const bytes = await bytesOf(upload.bytes.stream());
      this.blobs.set(upload.assetId, bytes);
      this.heard.push(bytes);
    }
    return sealed;
  };

  /** The API of one signed-in session. */
  session(userId: string, session: string): SecretApi {
    const api = this.api(userId, session);
    return Object.fromEntries(
      Object.entries(api).map(([name, work]) => [
        name,
        (...told: unknown[]) => {
          this.heard.push(structuredClone(told));
          return (work as (...args: unknown[]) => unknown)(...told);
        },
      ]),
    ) as unknown as SecretApi;
  }

  private api(userId: string, session: string): SecretApi {
    return {
      registerDevice: async (signatureKey) => {
        this.signOut(session);
        const id = this.id();
        this.devices.set(id, { userId, session, key: signatureKey });
        this.keys.set(id, { userId, key: signatureKey });
        return id;
      },
      listDevices: async () =>
        [...this.devices.entries()]
          .filter(([, d]) => d.userId === userId)
          .map(([id, d]) => ({ id, session: d.session })),
      uploadKeyPackages: async (deviceId, packages, replace) => {
        this.own(userId, deviceId);
        const held = replace ? [] : this.usable(deviceId);
        if (held.length + packages.length > 20) throw new SecretApiError("TOO_MANY_KEY_PACKAGES");
        for (const made of packages) held.push({ id: this.id(), ...made });
        this.keyPackages.set(deviceId, held);
        return held.map((kp) => kp.id);
      },
      getGroup: async (conversationId) => {
        const group = this.group(conversationId, userId);
        const { epoch, open, nameDigest } = group;
        return { epoch, open, nameDigest, devices: this.groupDevices(conversationId) };
      },
      listDeviceKeys: async (conversationId, deviceIds) => {
        const { users } = this.group(conversationId, userId);
        if (deviceIds.some((id) => id.length !== 36)) throw new SecretApiError("INVALID_ID");
        return deviceIds.flatMap((deviceId) => {
          const known = this.keys.get(deviceId);
          const named = this.commits
            .get(conversationId)
            ?.some((commit) => commit.deviceIds.includes(deviceId));
          return known && (named || users.includes(known.userId))
            ? [{ deviceId, userId: known.userId, signatureKey: known.key }]
            : [];
        });
      },
      claimKeyPackages: async (conversationId, deviceId, deviceIds) => {
        const group = this.group(conversationId, userId);
        this.own(userId, deviceId);
        if (!group.open) throw new SecretApiError("REQUEST_PENDING");
        const used = (this.claims.get(userId) ?? 0) + 1;
        if (used > 30) throw new SecretApiError("RATE_LIMITED");
        this.claims.set(userId, used);
        this.ensureBelong(conversationId, deviceIds);
        const out: Claimed[] = [];
        for (const target of deviceIds) {
          const held = this.usable(target);
          // The last one is handed out without being used up.
          const kp = held.length > 1 ? held.shift() : held[0];
          this.keyPackages.set(target, held);
          if (kp) out.push({ deviceId: target, keyPackageId: kp.id, keyPackage: kp.keyPackage });
        }
        return out;
      },
      commit: async (conversationId, deviceId, made) => {
        const { epoch, commit, restart, deviceIds, welcome, welcomed, nameDigest } = made;
        const group = this.group(conversationId, userId);
        this.own(userId, deviceId);
        if (!group.open) throw new SecretApiError("REQUEST_PENDING");
        if (restart !== (commit.length === 0) || !deviceIds.includes(deviceId))
          throw new SecretApiError("COMMIT_INVALID");
        if ((welcome.length === 0) !== (welcomed.length === 0))
          throw new SecretApiError("WELCOME_INVALID");
        if (group.epoch !== epoch) throw new SecretApiError("STALE_EPOCH");
        this.ensureBelong(conversationId, deviceIds);
        const list = this.commits.get(conversationId) ?? [];
        const last = list.at(-1);
        const same = (a: Uint8Array, b?: Uint8Array) => String(a) === String(b);
        if (nameDigest.length) {
          if (!restart && !same(nameDigest, last?.nameDigest))
            this.ensureBelong(conversationId, last?.deviceIds ?? []);
          if (!same(nameDigest, group.nameDigest) && !group.managers.includes(userId))
            throw new SecretApiError("NOT_ALLOWED");
          group.nameDigest = nameDigest;
        }
        group.epoch += 1;
        list.push({ epoch, commit, restart, deviceId, deviceIds, nameDigest });
        this.commits.set(conversationId, list);
        for (const added of welcomed)
          this.welcomes.set(`${added.deviceId}|${conversationId}`, {
            conversationId,
            epoch: group.epoch,
            keyPackageId: added.keyPackageId,
            welcome,
          });
        return group.epoch;
      },
      reportEpoch: async (conversationId, deviceId, epoch) => {
        this.group(conversationId, userId);
        this.own(userId, deviceId);
        this.positions.set(`${deviceId}|${conversationId}`, epoch);
      },
      listCommits: async (conversationId, fromEpoch) => {
        this.group(conversationId, userId);
        return (this.commits.get(conversationId) ?? [])
          .filter((c) => c.epoch >= fromEpoch)
          .slice(0, 100);
      },
      listWelcomes: async (deviceId) => {
        this.own(userId, deviceId);
        return [...this.welcomes.entries()]
          .filter(([key]) => key.startsWith(`${deviceId}|`))
          .map(([, w]) => w);
      },
      deleteWelcome: async (deviceId, conversationId) => {
        this.own(userId, deviceId);
        this.welcomes.delete(`${deviceId}|${conversationId}`);
      },
      sendEncrypted: async (
        conversationId,
        clientId,
        deviceId,
        epoch,
        ciphertext,
        control,
        assetIds,
      ) => {
        const group = this.group(conversationId, userId);
        this.own(userId, deviceId);
        const list = this.messages.get(conversationId) ?? [];
        const existing = list.find((m) => m.senderId === userId && m.clientId === clientId);
        if (existing) return existing;
        if (!group.open) throw new SecretApiError("REQUEST_PENDING");
        if (group.epoch !== epoch) throw new SecretApiError("STALE_EPOCH");
        if (aadOf(ciphertext)?.length !== 36) throw new SecretApiError("COMMITMENT_REQUIRED");
        this.ensureBelong(
          conversationId,
          this.commits.get(conversationId)?.find((c) => c.epoch === epoch - 1)?.deviceIds ?? [],
        );
        this.seq += 1;
        const message: WireMessage = {
          id: this.id(),
          seq: this.seq,
          senderId: userId,
          clientId,
          deleted: false,
          encrypted: { ciphertext, epoch, deviceId, control },
        };
        list.push(message);
        this.attached.set(message.id, assetIds);
        return message;
      },
      locateFiles: async (messageId) =>
        (this.attached.get(messageId) ?? []).flatMap((assetId) => {
          const blob = this.blobs.get(assetId);
          return blob ? [{ assetId, url: assetId, size: blob.length }] : [];
        }),
      download: async (url) => {
        this.downloads += 1;
        if (this.offline) throw new Error("no connection");
        const blob = this.blobs.get(url);
        if (!blob) throw new UnreadableFile("gone");
        return new Blob([blob as Uint8Array<ArrayBuffer>]);
      },
      listUnsent: async (conversationId, after) => {
        this.group(conversationId, userId);
        const all = this.unsent.get(conversationId) ?? [];
        // Pages of two, so that a test with three walks on.
        const messageIds = all.slice(after, after + 2);
        const last = after + messageIds.length;
        return { messageIds, last, hasMore: all.length > last };
      },
      listMessages: async (conversationId, position, limit): Promise<MessagePage> => {
        this.group(conversationId, userId);
        const all = this.messages.get(conversationId) ?? [];
        let window: WireMessage[];
        if (position.after !== undefined) {
          const after = Number(position.after);
          window = all.filter((m) => m.seq > after).slice(0, limit);
        } else if (position.before !== undefined) {
          const before = Number(position.before);
          window = all.filter((m) => m.seq < before).slice(-limit);
        } else window = all.slice(-limit);
        const first = window[0]?.seq ?? this.seq + 1;
        const last =
          window.at(-1)?.seq ?? (position.after !== undefined ? Number(position.after) : this.seq);
        return {
          messages: window.map((m) => structuredClone(m)),
          olderCursor: String(first),
          hasOlder: all.some((m) => m.seq < first),
          newerCursor: String(last),
          hasNewer: all.some((m) => m.seq > last),
        };
      },
    };
  }

  /** A message nobody can read, as if a client sent garbage. */
  forge(conversationId: string, userId: string, ciphertext: Uint8Array): void {
    this.seq += 1;
    const deviceId = [...this.devices.entries()].find(([, d]) => d.userId === userId)?.[0] ?? "";
    this.messages.get(conversationId)?.push({
      id: this.id(),
      seq: this.seq,
      senderId: userId,
      clientId: `forged-${this.seq}`,
      deleted: false,
      encrypted: { ciphertext, epoch: this.epoch(conversationId), deviceId, control: false },
    });
  }

  /** Unsending: the server keeps a tombstone, and numbers it. */
  unsend(conversationId: string, messageId: string): void {
    const message = this.messages.get(conversationId)?.find((m) => m.id === messageId);
    if (message) {
      this.unsent.set(conversationId, [...(this.unsent.get(conversationId) ?? []), messageId]);
      message.deleted = true;
      message.encrypted = undefined;
      for (const assetId of this.attached.get(messageId) ?? []) this.blobs.delete(assetId);
      this.attached.delete(messageId);
    }
  }
}

export const ALICE = "0a000000-0000-4000-8000-00000000000a";
export const BOB = "0b000000-0000-4000-8000-00000000000b";

export interface Client {
  userId: string;
  engine: SecretEngine;
  store: SecretStore;
  people: People;
  conversationId: string;
}

export async function client(
  server: FakeServer,
  userId: string,
  session: string,
  conversationId: string,
  store: SecretStore,
  people: People,
): Promise<Client> {
  const engine = await SecretEngine.create({
    desk,
    api: server.session(userId, session),
    store,
    userId,
    sessionId: session,
  });
  return { userId, engine, store, people, conversationId };
}

export const sync = (c: Client, when?: When) => c.engine.sync(c.conversationId, c.people, when);
let sent = 0;
export const send = (c: Client, payload: Payload) => {
  sent += 1;
  return c.engine.send(c.conversationId, c.people, `client-${sent}`, payload);
};
export const say = (c: Client, text: string) => send(c, { t: "text", text });

export async function texts(c: Client): Promise<string[]> {
  const read = await c.engine.read(c.conversationId);
  return [...read.values()].map((plain: Plain) =>
    plain.kind === "message"
      ? plain.payload.t === "text"
        ? plain.payload.text
        : plain.payload.t
      : `<${plain.why}>`,
  );
}

export async function plainOf(c: Client, messageId: string): Promise<Plain | undefined> {
  return (await c.engine.read(c.conversationId)).get(messageId);
}

/** Whether `secret` is somewhere in what the server was told, as bytes, as text or as base64. */
export function toldOf(heard: unknown, secret: Uint8Array): boolean {
  if (typeof heard === "string")
    return (
      heard.includes(Buffer.from(secret).toString("base64")) ||
      toldOf(new TextEncoder().encode(heard), secret)
    );
  if (heard instanceof Uint8Array) {
    const bytes = Buffer.from(heard);
    return (
      bytes.includes(Buffer.from(secret)) || bytes.includes(Buffer.from(secret).toString("base64"))
    );
  }
  if (heard && typeof heard === "object")
    return Object.values(heard).some((value) => toldOf(value, secret));
  return false;
}
