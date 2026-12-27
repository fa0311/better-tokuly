import * as mls from "ts-mls";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { itemOf, uploadsOf } from "./client";
import {
  type Claimed,
  decodeEnvelope,
  encodeEnvelope,
  type MessagePage,
  type NewKeyPackage,
  type Plain,
  type SecretApi,
  SecretApiError,
  SecretEngine,
  type WelcomeIn,
  type WireMessage,
} from "./engine";
import {
  FileTooLarge,
  type PreparedFile,
  type SealedFile,
  sealFile,
  UnreadableFile,
} from "./files";
import {
  decodePayload,
  encodePayload,
  type MediaItem,
  type Payload,
  type PiecedPart,
} from "./payload";
import type { SecretStore } from "./store";
import { bytesOf as allOf, desk, STORES } from "./testing/stores";

/** The delivery service as the server runs it, in memory, with its rules. */
class FakeServer {
  private devices = new Map<string, { userId: string; session: string; key: Uint8Array }>();
  /** Of every device there was. */
  private keys = new Map<string, { userId: string; key: Uint8Array }>();
  private keyPackages = new Map<string, Array<{ id: string } & NewKeyPackage>>();
  /** A server that hands out KeyPackages also after their end. */
  servesExpired = false;
  private groups = new Map<string, { epoch: number; users: [string, string]; open: boolean }>();
  private commits = new Map<string, Array<{ epoch: number; commit: Uint8Array }>>();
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
    const id = this.id();
    this.groups.set(id, { epoch: 0, users: [a, b], open });
    this.messages.set(id, []);
    return id;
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

  private own(userId: string, deviceId: string) {
    const device = this.devices.get(deviceId);
    if (!device || device.userId !== userId) throw new SecretApiError("DEVICE_NOT_FOUND");
    return device;
  }

  private group(conversationId: string, userId: string) {
    const group = this.groups.get(conversationId);
    if (!group?.users.includes(userId)) throw new SecretApiError("CONVERSATION_NOT_FOUND");
    return group;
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
      const bytes = await allOf(upload.bytes.stream());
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
        [...this.devices.entries()].filter(([, d]) => d.userId === userId).map(([id]) => id),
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
        return { epoch: group.epoch, open: group.open, devices: this.groupDevices(conversationId) };
      },
      listDeviceKeys: async (conversationId, deviceIds) => {
        const { users } = this.group(conversationId, userId);
        if (deviceIds.some((id) => id.length !== 36)) throw new SecretApiError("INVALID_ID");
        return deviceIds.flatMap((deviceId) => {
          const known = this.keys.get(deviceId);
          return known && users.includes(known.userId)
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
        const allowed = new Set(this.groupDevices(conversationId).map((d) => d.deviceId));
        const out: Claimed[] = [];
        for (const target of deviceIds) {
          if (target === deviceId || !allowed.has(target)) continue;
          const held = this.usable(target);
          // The last one is handed out without being used up.
          const kp = held.length > 1 ? held.shift() : held[0];
          this.keyPackages.set(target, held);
          if (kp) out.push({ deviceId: target, keyPackageId: kp.id, keyPackage: kp.keyPackage });
        }
        return out;
      },
      commit: async (conversationId, deviceId, epoch, commit, welcomes) => {
        const group = this.group(conversationId, userId);
        this.own(userId, deviceId);
        if (!group.open) throw new SecretApiError("REQUEST_PENDING");
        const allowed = new Set(this.groupDevices(conversationId).map((d) => d.deviceId));
        if (!welcomes.every((w) => allowed.has(w.deviceId)))
          throw new SecretApiError("DEVICE_NOT_FOUND");
        if (group.epoch !== epoch) throw new SecretApiError("STALE_EPOCH");
        group.epoch += 1;
        const list = this.commits.get(conversationId) ?? [];
        list.push({ epoch, commit });
        this.commits.set(conversationId, list);
        for (const w of welcomes)
          this.welcomes.set(`${w.deviceId}|${conversationId}`, {
            conversationId,
            epoch: group.epoch,
            keyPackageId: w.keyPackageId,
            welcome: w.welcome,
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

const ALICE = "0a000000-0000-4000-8000-00000000000a";
const BOB = "0b000000-0000-4000-8000-00000000000b";

/** Of the kind the running tests are about. */
let newStore: () => SecretStore;

interface Client {
  engine: SecretEngine;
  store: SecretStore;
  members: string[];
  conversationId: string;
}

async function client(
  server: FakeServer,
  userId: string,
  session: string,
  conversationId: string,
  store: SecretStore = newStore(),
): Promise<Client> {
  const engine = await SecretEngine.create({
    desk,
    api: server.session(userId, session),
    store,
    userId,
  });
  return { engine, store, members: [ALICE, BOB], conversationId };
}

const sync = (c: Client) => c.engine.sync(c.conversationId, c.members);
let sent = 0;
const send = (c: Client, payload: Payload) => {
  sent += 1;
  return c.engine.send(c.conversationId, c.members, `client-${sent}`, payload);
};
const say = (c: Client, text: string) => send(c, { t: "text", text });

async function texts(c: Client): Promise<string[]> {
  const read = await c.engine.read(c.conversationId);
  return [...read.values()].map((plain: Plain) =>
    plain.kind === "message"
      ? plain.payload.t === "text"
        ? plain.payload.text
        : plain.payload.t
      : `<${plain.why}>`,
  );
}

async function plainOf(c: Client, messageId: string): Promise<Plain | undefined> {
  return (await c.engine.read(c.conversationId)).get(messageId);
}

describe.each(STORES)("secret talk engine, kept in %s", (_, store) => {
  beforeEach(() => {
    newStore = store;
  });

  it("lets two devices talk, and reads again after a reload", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();

    expect(await sync(alice)).toBe("ready");
    expect(server.epoch(talk)).toBe(1);
    const hello = await say(alice, "hello");
    expect(await sync(bob)).toBe("ready");
    expect(await plainOf(bob, hello.id)).toMatchObject({
      kind: "message",
      sender: ALICE,
      payload: { t: "text", text: "hello" },
    });

    const reply = await send(bob, { t: "text", text: "hi!", reply: hello.id });
    await send(bob, { t: "react", target: hello.id, emoji: "👍", add: true });
    await send(alice, { t: "edit", target: hello.id, text: "hello there" });
    await sync(alice);
    await sync(bob);
    expect(await plainOf(alice, reply.id)).toMatchObject({ payload: { reply: hello.id } });
    expect(await texts(bob)).toEqual(["hello", "hi!", "react", "edit"]);
    expect(await texts(alice)).toEqual(["hello", "hi!", "react", "edit"]);

    // The ciphertext on the server says nothing.
    const stored = server.serverMessages(talk)[0]?.encrypted?.ciphertext ?? new Uint8Array();
    expect(new TextDecoder().decode(stored)).not.toContain("hello");

    // A reload: a new engine on the same store keeps everything and goes on.
    const bobAgain = await client(server, BOB, "b1", talk, bob.store);
    expect(await texts(bobAgain)).toEqual(["hello", "hi!", "react", "edit"]);
    await say(alice, "still there?");
    expect(await sync(bobAgain)).toBe("ready");
    expect((await texts(bobAgain)).at(-1)).toBe("still there?");
    await say(bobAgain, "yes");
    await sync(alice);
    expect((await texts(alice)).at(-1)).toBe("yes");
  });

  it("waits for acceptance before there is a group", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB, false);
    const alice = await client(server, ALICE, "a1", talk);
    expect(await sync(alice)).toBe("pending");
    expect(server.epoch(talk)).toBe(0);
    server.accept(talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    expect(await sync(alice)).toBe("ready");
    expect(await sync(bob)).toBe("ready");
  });

  it("adds a new device of a member, which cannot read what came before it", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    await say(alice, "before");

    const bobPhone = await client(server, BOB, "b2", talk);
    expect(await sync(bobPhone)).toBe("waiting");
    // Any device of the group adds it on its next sync.
    await sync(alice);
    expect(await sync(bobPhone)).toBe("ready");
    await say(alice, "after");
    await sync(bobPhone);
    expect(await texts(bobPhone)).toEqual(["<before>", "after"]);
    await sync(bob);
    expect(await texts(bob)).toEqual(["before", "after"]);
    // Bob's two devices read each other.
    await say(bobPhone, "from the phone");
    await sync(bob);
    expect((await texts(bob)).at(-1)).toBe("from the phone");
  });

  it("removes a signed-out device and adds the account's next one", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    await say(bob, "one");

    // Bob signs out (the device goes with the session; the browser forgets its store) and back in.
    server.signOut("b1");
    const bobAgain = await client(server, BOB, "b3", talk);
    await bobAgain.engine.prepare();
    expect(await sync(bobAgain)).toBe("waiting");
    const before = server.epoch(talk);
    await sync(alice);
    expect(server.epoch(talk)).toBe(before + 1);
    expect(await sync(bobAgain)).toBe("ready");
    await say(alice, "two");
    await sync(bobAgain);
    expect(await texts(bobAgain)).toEqual(["<before>", "two"]);
    // The signed-out device is out of the group: Alice's tree has two leaves.
    await say(bobAgain, "three");
    await sync(alice);
    expect(await texts(alice)).toEqual(["one", "two", "three"]);
  });

  it("starts over when nobody is left to add a device", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    await say(alice, "old");
    await sync(bob);

    // Alice signs out; Bob's only device loses its store (it registers again).
    server.signOut("a1");
    const bobFresh = await client(server, BOB, "b1", talk);
    const aliceAgain = await client(server, ALICE, "a2", talk);
    await aliceAgain.engine.prepare();
    expect(await sync(bobFresh)).toBe("ready");
    expect(await sync(aliceAgain)).toBe("ready");
    await say(aliceAgain, "new");
    await sync(bobFresh);
    expect(await texts(bobFresh)).toEqual(["<before>", "new"]);
  });

  it("refuses a commit made in an old epoch, and both sides recover from the race", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);

    const api = server.session(ALICE, "a1");
    const [device] = await api.listDevices();
    await expect(
      api.commit(talk, device as string, 0, new Uint8Array([1]), []),
    ).rejects.toMatchObject({
      reason: "STALE_EPOCH",
    });

    // A new device of Bob: both members' devices try to add it at once.
    const bobPhone = await client(server, BOB, "b2", talk);
    await bobPhone.engine.prepare();
    const epoch = server.epoch(talk);
    expect(await Promise.all([sync(alice), sync(bob)])).toEqual(["ready", "ready"]);
    expect(server.epoch(talk)).toBe(epoch + 1);
    expect(await sync(bobPhone)).toBe("ready");
    await say(bobPhone, "hi all");
    await Promise.all([sync(alice), sync(bob)]);
    expect((await texts(alice)).at(-1)).toBe("hi all");
    expect((await texts(bob)).at(-1)).toBe("hi all");
  });

  it("sends again in the new epoch when the group moved on", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    const bobPhone = await client(server, BOB, "b2", talk);
    await bobPhone.engine.prepare();
    await sync(alice); // adds the phone: Bob's laptop is an epoch behind
    const message = await say(bob, "late");
    expect(message.encrypted?.epoch).toBe(server.epoch(talk));
    await sync(alice);
    await sync(bobPhone);
    expect((await texts(alice)).at(-1)).toBe("late");
    expect((await texts(bobPhone)).at(-1)).toBe("late");
  });

  it("limits how many KeyPackages can be drained, and keeps a device's last one", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    const api = server.session(ALICE, "a1");
    const bobApi = server.session(BOB, "b1");
    const [aliceDevice] = await api.listDevices();
    const [bobDevice] = await bobApi.listDevices();
    const ids: string[] = [];
    let refused: unknown;
    for (let i = 0; i < 40; i++) {
      try {
        const claimed = await api.claimKeyPackages(talk, aliceDevice as string, [
          bobDevice as string,
        ]);
        ids.push(...claimed.map((c) => c.keyPackageId));
      } catch (error) {
        refused = error;
        break;
      }
    }
    expect(refused).toMatchObject({ reason: "RATE_LIMITED" });
    // Creating the group took one; 18 more are used up, then the last one comes again and again.
    expect(ids.length).toBe(29);
    expect(new Set(ids).size).toBe(19);
    expect((await bobApi.uploadKeyPackages(bobDevice as string, [], false)).length).toBe(1);
    // Bob's device tops its KeyPackages up again.
    await bob.engine.prepare();
    expect((await bobApi.uploadKeyPackages(bobDevice as string, [], false)).length).toBe(20);
  });

  it("forgets an unsent message and marks what it cannot read", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    const gone = await say(alice, "oops");
    server.forge(talk, ALICE, new Uint8Array([0, 1, 2, 3]));
    await sync(bob);
    expect(await texts(bob)).toEqual(["oops", "<failed>"]);
    server.unsend(talk, gone.id);
    await bob.engine.forget(talk, [gone.id]);
    expect(await texts(bob)).toEqual(["<failed>"]);
  });

  it("drops what was unsent while it was away, however long ago it had read it", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    const secrets = [
      await say(alice, "tpyo one"),
      await say(alice, "two"),
      await say(alice, "three"),
    ];
    await send(alice, { t: "edit", target: secrets[0]?.id as string, text: "typo one" });
    await send(bob, { t: "text", text: "what?", reply: secrets[0]?.id });
    await sync(alice);
    await sync(bob);
    expect(await texts(bob)).toEqual(["tpyo one", "two", "three", "edit", "what?"]);

    // Bob closes the tab; Alice unsends everything and says something else.
    for (const secret of secrets) server.unsend(talk, secret.id);
    await say(alice, "nothing");
    const removed: string[] = [];
    const again = await SecretEngine.create({
      desk,
      api: server.session(BOB, "b1"),
      store: bob.store,
      userId: BOB,
      onPlain: (_, __, ids) => removed.push(...ids),
    });
    expect(await again.sync(talk, bob.members)).toBe("ready");
    expect(await texts({ ...bob, engine: again })).toEqual(["what?", "nothing"]);
    expect(removed).toEqual(expect.arrayContaining(secrets.map((s) => s.id)));
    expect(JSON.stringify(await bob.store.list("plain/"))).not.toMatch(/typo|tpyo|two|three/);

    // It asks only for what is new from then on, and before it needs any key.
    await sync(alice);
    expect(await texts(alice)).toEqual(["what?", "nothing"]);
    expect(await bob.store.get(`unsent/${talk}`)).toBe(3);
  });

  it("keeps no edit of a message that was unsent before it read either", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    const gone = await say(alice, "first words");
    await send(alice, { t: "edit", target: gone.id, text: "better words" });
    await say(alice, "after");
    server.unsend(talk, gone.id);
    await sync(bob);
    expect(await texts(bob)).toEqual(["after"]);
    expect(JSON.stringify(await bob.store.list(""))).not.toContain("words");
  });

  it("says which epoch it is at, once it has stored it", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    expect([...server.positions.values()]).toEqual([1, 1]);
    const bobPhone = await client(server, BOB, "b2", talk);
    await bobPhone.engine.prepare();
    await sync(alice);
    // Bob's laptop has not read the last commit yet.
    expect([...server.positions.values()]).toEqual([2, 1]);
    await sync(bob);
    await sync(bobPhone);
    expect([...server.positions.values()]).toEqual([2, 2, 2]);
  });

  it("joins anew when the commits it needs are gone, and keeps what it had read", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    await say(alice, "read");
    await sync(bob);

    // Bob is away while devices come and go, for longer than the server keeps commits.
    for (const session of ["b2", "b3"]) {
      const phone = await client(server, BOB, session, talk);
      await phone.engine.prepare();
      await sync(alice);
      server.signOut(session);
      await sync(alice);
    }
    await say(alice, "missed");
    server.dropOldCommits(talk);

    expect(await sync(bob)).toBe("ready");
    expect(await texts(bob)).toEqual(["read", "<before>"]);
    await sync(alice);
    await say(alice, "welcome back");
    await sync(bob);
    await say(bob, "hi");
    await sync(alice);
    expect(await texts(bob)).toEqual(["read", "<before>", "welcome back", "hi"]);
    expect(await texts(alice)).toEqual(["read", "missed", "welcome back", "hi"]);
  });

  it("notes the devices that join and leave, on every device that was there", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    const changes = async (c: Client) =>
      (await c.engine.devices(talk))?.changes.map((x) => [x.change, x.userId, x.epoch]);
    expect(await changes(alice)).toEqual([]);
    expect((await alice.engine.devices(talk))?.now.map((d) => d.userId)).toEqual([ALICE, BOB]);

    // Somebody signs in as Bob.
    const stranger = await client(server, BOB, "b2", talk);
    await stranger.engine.prepare();
    await sync(alice);
    await sync(bob);
    await sync(stranger);
    expect(await changes(alice)).toEqual([["joined", BOB, 2]]);
    expect(await changes(bob)).toEqual([["joined", BOB, 2]]);
    expect(await changes(stranger)).toEqual([]);

    // Bob signs that device out.
    server.signOut("b2");
    await sync(bob);
    await sync(alice);
    const both = [
      ["joined", BOB, 2],
      ["left", BOB, 3],
    ];
    expect(await changes(alice)).toEqual(both);
    expect(await changes(bob)).toEqual(both);
    expect((await alice.engine.devices(talk))?.now).toHaveLength(2);
  });

  it("notes the devices also across a group that was started over", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    // Alice signs in elsewhere while Bob's browser loses its group: Bob starts it over.
    const phone = await client(server, ALICE, "a2", talk);
    await phone.engine.prepare();
    await bob.store.write([], [`group/${talk}`]);
    expect(await sync(bob)).toBe("ready");
    expect((await bob.engine.devices(talk))?.changes).toMatchObject([
      { change: "joined", userId: ALICE },
    ]);
  });

  it("refuses another key for a device it knows", async () => {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB, false);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    // Alice learns Bob's key; then the server names another, with KeyPackages to match.
    await sync(alice);
    const other = await SecretEngine.create({
      desk,
      api: {
        ...server.session(BOB, "b1"),
        registerDevice: async (key) => {
          server.swapKey(BOB, key);
          const [id] = await server.session(BOB, "b1").listDevices();
          return id as string;
        },
        uploadKeyPackages: async (id, packages) => server.replacePackages(id, packages),
      },
      store: newStore(),
      userId: BOB,
    });
    await other.prepare();
    server.accept(talk);
    expect(await sync(alice)).toBe("ready");
    expect((await alice.engine.devices(talk))?.now.map((d) => d.userId)).toEqual([ALICE]);
  });
});

const DAY = 24 * 3600 * 1000;

/** The keys of a client's group, as the library holds them. */
async function groupOf(c: Client): Promise<mls.ClientState> {
  const record = await c.store.get<{ state: Uint8Array }>(`group/${c.conversationId}`);
  const state = record && mls.decode(mls.clientStateDecoder, record.state);
  if (!state) throw new Error("not in the group");
  return state;
}

const privateKeysOf = async (c: Client) =>
  Object.values((await groupOf(c)).privatePath.privateKeys).map((key) => key.toString());

/** An API in which one call goes wrong as `make` says, until `mend`. */
function broken<K extends keyof SecretApi>(
  api: SecretApi,
  name: K,
  make: (work: SecretApi[K]) => SecretApi[K],
) {
  const right = api[name];
  api[name] = make(right.bind(api) as SecretApi[K]);
  return () => {
    api[name] = right;
  };
}

const bytesOf = (text: string) => new TextEncoder().encode(text);
const LIMIT = 1_000_000;
const FILES: PreparedFile[] = [
  {
    kind: "image",
    content: new Blob(["a photo of the sea at dawn"]),
    contentType: "image/jpeg",
    name: "IMG_20261224_Kyoto.jpg",
    preview: bytesOf("the small photo of the sea"),
    width: 1200,
    height: 900,
  },
  {
    kind: "video",
    content: new Blob(["a video of the sea at dusk"]),
    contentType: "video/mp4",
    preview: bytesOf("the poster of the sea video"),
    width: 720,
    height: 1280,
    duration: 12.5,
  },
  {
    kind: "audio",
    content: new Blob(["a voice saying good night"]),
    contentType: "audio/webm;codecs=opus",
    duration: 3.25,
    waveform: new Uint8Array([0, 128, 255]),
  },
  {
    kind: "file",
    content: new Blob(["the plan for the surprise"]),
    contentType: "application/pdf",
    name: "surprise.pdf",
  },
];

/** Whether `secret` is somewhere in what the server was told, as bytes, as text or as base64. */
function toldOf(heard: unknown, secret: Uint8Array): boolean {
  if (typeof heard === "string")
    return heard.includes(Buffer.from(secret).toString("base64")) || toldOf(bytesOf(heard), secret);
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

describe.each(STORES)("files in a secret talk, kept in %s", (_, store) => {
  beforeEach(() => {
    newStore = store;
  });

  async function pair() {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const alice = await client(server, ALICE, "a1", talk);
    const bob = await client(server, BOB, "b1", talk);
    await bob.engine.prepare();
    await sync(alice);
    await sync(bob);
    return { server, talk, alice, bob };
  }

  async function sendFiles(server: FakeServer, from: Client, files: PreparedFile[], text = "") {
    const sealed = await Promise.all(files.map(server.upload));
    sent += 1;
    const message = await from.engine.send(
      from.conversationId,
      from.members,
      `client-${sent}`,
      { t: "media", text, items: sealed.map(itemOf) },
      sealed.flatMap(keptOf),
    );
    return { message, items: sealed.map(itemOf) };
  }

  const keptOf = (sealed: SealedFile) =>
    uploadsOf(sealed).map(({ assetId = "", bytes }): [string, typeof bytes] => [assetId, bytes]);
  const open = async (c: Client, messageId: string, assetId = "") =>
    allOf((await c.engine.file(c.conversationId, messageId, assetId)).content);
  const contentOf = async ({ content }: PreparedFile) => allOf(content.stream());
  const keptFiles = (c: Client) => c.store.keys("file/");

  it.each(FILES.map((file) => [file.kind, file] as const))(
    "carries a file of each kind to the other device: %s",
    async (_kind, file) => {
      const { server, alice, bob } = await pair();
      const { message } = await sendFiles(server, alice, [file], "look");
      await sync(bob);
      const plain = await plainOf(bob, message.id);
      const payload = plain?.kind === "message" ? plain.payload : undefined;
      const item = payload?.t === "media" ? payload.items[0] : undefined;
      expect(payload).toMatchObject({ t: "media", text: "look" });
      expect(item).toMatchObject({
        kind: file.kind,
        file: {
          contentType: file.contentType.split(";")[0],
          size: file.content.size,
          // A photo's own name can say where and when it was taken.
          filename: file.kind === "file" ? file.name : "",
        },
      });
      expect(item?.width).toBe(file.width);
      expect(item?.height).toBe(file.height);
      expect(item?.duration).toBe(file.duration);
      expect(await open(bob, message.id, item?.file.url)).toEqual(await contentOf(file));
      expect(item?.preview === undefined).toBe(file.preview === undefined);
      if (item?.preview)
        expect(await open(bob, message.id, item.preview.url)).toEqual(file.preview);

      // Kept: neither device asks for it again, also after a reload.
      const downloads = server.downloads;
      const bobAgain = await client(server, BOB, "b1", bob.conversationId, bob.store);
      expect(await open(bobAgain, message.id, item?.file.url)).toEqual(await contentOf(file));
      expect(await open(alice, message.id, item?.file.url)).toEqual(await contentOf(file));
      expect(server.downloads).toBe(downloads);
    },
  );

  it("tells the server no key, no name and nothing of what the files hold", async () => {
    const { server, talk, alice, bob } = await pair();
    const { message, items } = await sendFiles(server, alice, FILES, "a caption");
    await sync(bob);
    for (const item of items) await open(bob, message.id, item.file.url);
    const told = [server.heard, server.serverMessages(talk), [...server.blobs.values()]];
    const secrets = [
      ...(await Promise.all(FILES.map(contentOf))),
      ...FILES.flatMap(({ preview, name }) => [
        ...(preview ? [preview] : []),
        ...(name ? [bytesOf(name)] : []),
      ]),
      ...items.flatMap(({ file, preview }) =>
        [file, ...(preview ? [preview] : [])].map((part) => Buffer.from(part.key, "base64")),
      ),
      bytesOf("a caption"),
      bytesOf("image/jpeg"),
    ];
    for (const secret of secrets) expect(toldOf(told, secret)).toBe(false);
    // The check itself sees what was told.
    expect(toldOf(told, bytesOf(items[0]?.file.url ?? "?"))).toBe(true);
    // Each file has a key of its own.
    const parts = items.flatMap(({ file, preview }) => (preview ? [file, preview] : [file]));
    expect(new Set(parts.map((part) => part.key)).size).toBe(parts.length);
  });

  it("shows nothing of a file that is not what its message says", async () => {
    const { server, alice, bob } = await pair();
    const { message, items } = await sendFiles(server, alice, [FILES[3] as PreparedFile]);
    await sync(bob);
    const assetId = items[0]?.file.url ?? "";
    const sealed = server.blobs.get(assetId) ?? new Uint8Array();
    const flipped = sealed.slice();
    flipped[3] = (flipped[3] ?? 0) ^ 1;
    for (const wrong of [
      flipped,
      sealed.slice(0, -1),
      new Uint8Array(sealed.length),
      new Uint8Array(),
    ]) {
      server.blobs.set(assetId, wrong);
      await expect(open(bob, message.id, assetId)).rejects.toMatchObject({ why: "damaged" });
    }
    server.blobs.delete(assetId);
    await expect(open(bob, message.id, assetId)).rejects.toMatchObject({ why: "gone" });
    expect(await keptFiles(bob)).toEqual([]);
    // What is there after all is shown.
    server.blobs.set(assetId, sealed);
    expect(await open(bob, message.id, assetId)).toEqual(await contentOf(FILES[3] as PreparedFile));
  });

  it("shows a file it kept in the clear, from before they were kept encrypted", async () => {
    const { server, alice, bob } = await pair();
    const { message, items } = await sendFiles(server, alice, [FILES[3] as PreparedFile]);
    await sync(bob);
    const assetId = items[0]?.file.url ?? "";
    const old = bytesOf("as it was kept");
    vi.spyOn(bob.store, "get").mockImplementation(async (key) =>
      key.startsWith("file/")
        ? (old as never)
        : ((await bob.store.list(key)).find(([at]) => at === key)?.[1] as never),
    );
    expect(await open(bob, message.id, assetId)).toEqual(old);
    expect(server.downloads).toBe(0);
  });

  it("does not open a file with another key", async () => {
    const { server, alice, bob } = await pair();
    const sealed = await server.upload(FILES[3] as PreparedFile);
    const other = await server.upload(FILES[3] as PreparedFile);
    const item = itemOf(sealed);
    const wrong: MediaItem = { ...item, file: { ...item.file, key: other.file.part.key } };
    const message = await alice.engine.send(
      alice.conversationId,
      alice.members,
      "wrong-key",
      { t: "media", text: "", items: [wrong] },
      keptOf(sealed),
    );
    await sync(bob);
    await expect(open(bob, message.id, item.file.url)).rejects.toMatchObject({ why: "damaged" });
  });

  it("lets a file that could not be asked for be asked for again", async () => {
    const { server, alice, bob } = await pair();
    const { message, items } = await sendFiles(server, alice, [FILES[0] as PreparedFile]);
    await sync(bob);
    const assetId = items[0]?.file.url ?? "";
    server.offline = true;
    const failed = await open(bob, message.id, assetId).catch((error: unknown) => error);
    expect(failed).toBeInstanceOf(Error);
    expect(failed).not.toBeInstanceOf(UnreadableFile);
    server.offline = false;
    await expect(open(bob, message.id, "someone-elses-upload")).rejects.toBeInstanceOf(
      UnreadableFile,
    );
    expect(await open(bob, message.id, assetId)).toEqual(await contentOf(FILES[0] as PreparedFile));
  });

  it("drops the files with the message that is unsent, there or away", async () => {
    const { server, talk, alice, bob } = await pair();
    const first = await sendFiles(server, alice, [FILES[0] as PreparedFile]);
    const second = await sendFiles(server, alice, [FILES[1] as PreparedFile]);
    await sync(bob);
    for (const { message, items } of [first, second])
      for (const part of [items[0]?.file, items[0]?.preview])
        await open(bob, message.id, part?.url);
    expect(await keptFiles(bob)).toHaveLength(4);
    server.unsend(talk, first.message.id);
    await bob.engine.forget(talk, [first.message.id]);
    expect((await keptFiles(bob)).every((key) => key.includes(second.message.id))).toBe(true);
    expect(await keptFiles(bob)).toHaveLength(2);
    server.unsend(talk, second.message.id);
    await sync(bob);
    expect(await keptFiles(bob)).toEqual([]);
    await expect(open(bob, second.message.id, second.items[0]?.file.url)).rejects.toMatchObject({
      why: "gone",
    });
    await sync(alice);
    expect(await keptFiles(alice)).toEqual([]);
  });

  it("keeps the message when there is no room for its files", async () => {
    const { server, alice } = await pair();
    const write = alice.store.write.bind(alice.store);
    vi.spyOn(alice.store, "write").mockImplementation(async (puts, deletes) => {
      if (puts.some(([, value]) => value instanceof Blob)) throw new Error("no room");
      return write(puts, deletes);
    });
    const { message, items } = await sendFiles(server, alice, [FILES[3] as PreparedFile]);
    expect(await plainOf(alice, message.id)).toMatchObject({ payload: { t: "media" } });
    expect(await open(alice, message.id, items[0]?.file.url)).toEqual(
      await contentOf(FILES[3] as PreparedFile),
    );
    expect(server.downloads).toBe(1);
  });
});

describe("what a message says of its files", () => {
  const item = async () => {
    const sealed = await sealFile(FILES[0] as PreparedFile, desk, LIMIT);
    for (const upload of uploadsOf(sealed)) upload.assetId = "00000000-0000-4000-8000-000000000001";
    return itemOf(sealed);
  };
  const read = (payload: unknown) =>
    decodePayload(
      new TextEncoder().encode(
        JSON.stringify({ v: 1, t: "media", text: "", ...(payload as object) }),
      ),
    );

  it("reads back what it wrote", async () => {
    const payload: Payload = { t: "media", text: "hi", items: [await item()], reply: "a" };
    expect(decodePayload(encodePayload(payload))).toEqual(payload);
  });

  it("refuses as a whole what it does not know, rather than reading half of it", async () => {
    const good = await item();
    expect(read({ items: [good] })).toBeDefined();
    const part = (change: object) => ({ items: [{ ...good, file: { ...good.file, ...change } }] });
    const unknown: Array<[string, unknown]> = [
      ["another coding", part({ contentEncoding: "aesgcm" })],
      ["no encryption", part({ contentEncoding: undefined })],
      ["both ways at once", part({ encAlg: 1, nonce: "AAAAAAAAAAAAAAAA", aad: "" })],
      ["another hash", part({ hashAlg: 7 })],
      ["additional data", part({ aad: "AAAA" })],
      ["an address that ends", part({ expires: 1_800_000_000 })],
      ["a description", part({ description: "the sea" })],
      ["an address of its own", part({ url: "https://tracker.test/pixel" })],
      ["a short key", part({ key: "AAAA" })],
      ["a field nobody knows", part({ partIndex: 1 })],
      ["a kind nobody knows", { items: [{ ...good, kind: "model" }] }],
      ["nothing", { items: [] }],
      ["more beside the files", { items: [good], expires: 5 }],
      ["one good and one not", { items: [good, { kind: "image" }] }],
    ];
    for (const [what, payload] of unknown) expect([what, read(payload)]).toEqual([what, undefined]);
  });

  it("reads a file from before they went in records, with nothing but what it had", async () => {
    const { contentEncoding: _, ...part } = (await item()).file as PiecedPart;
    const whole = { ...part, encAlg: 1, nonce: "AAAAAAAAAAAAAAAA", aad: "" };
    const reads = (change: object) =>
      read({ items: [{ kind: "file", file: { ...whole, ...change } }] }) !== undefined;
    expect(reads({})).toBe(true);
    expect(reads({ encAlg: 2 })).toBe(false);
    expect(reads({ encAlg: 0 })).toBe(false);
    expect(reads({ aad: "AAAA" })).toBe(false);
    expect(reads({ nonce: "AAAA" })).toBe(false);
  });

  it("takes no more in memory, or unasked, than a file could have before", async () => {
    const most = 32 * 1024 * 1024;
    const { file, ...about } = await item();
    const { contentEncoding: _, ...part } = file as PiecedPart;
    const whole = { ...part, encAlg: 1, nonce: "AAAAAAAAAAAAAAAA", aad: "" };
    const reads = (said: object) => read({ items: [{ ...about, ...said }] }) !== undefined;
    for (const [size, fits] of [
      [most, true],
      [most + 1, false],
    ] as const) {
      expect(reads({ file: { ...whole, size } })).toBe(fits);
      expect(reads({ file, preview: { ...file, size } })).toBe(fits);
      expect(reads({ file, preview: { ...whole, size } })).toBe(fits);
      expect(reads({ file: { ...file, size } })).toBe(true);
    }
  });

  it("does not take what the server would not", async () => {
    const file: PreparedFile = {
      kind: "file",
      content: new Blob([new Uint8Array(85)]),
      contentType: "text/plain",
    };
    const store = vi.spyOn(desk, "store");
    await expect(sealFile(file, desk, 84)).rejects.toMatchObject({ limit: 84 });
    await expect(sealFile(file, desk, 84)).rejects.toBeInstanceOf(FileTooLarge);
    expect(store).not.toHaveBeenCalled();
    await sealFile(file, desk, 85);
    expect(store).toHaveBeenCalledOnce();
    store.mockRestore();
  });
});

describe.each(STORES)("what RFC 9420 leaves to the application, kept in %s", (_, store) => {
  beforeEach(() => {
    newStore = store;
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T00:00:00Z") });
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const pass = (days: number) => vi.setSystemTime(Date.now() + days * DAY);

  /** A talk of two devices (more with `phone`), all in the group; `apis` are what the engines call. */
  async function talking(...sessions: Array<[string, string]>) {
    const server = new FakeServer();
    const talk = server.talk(ALICE, BOB);
    const clients: Client[] = [];
    const apis: SecretApi[] = [];
    for (const [userId, session] of sessions) {
      const api = server.session(userId, session);
      const store = newStore();
      const engine = await SecretEngine.create({ desk, api, store, userId });
      await engine.prepare();
      apis.push(api);
      clients.push({ engine, store, members: [ALICE, BOB], conversationId: talk });
    }
    for (const c of clients) expect(await sync(c)).toBe("ready");
    return { server, talk, clients, apis };
  }

  describe("key refresh", () => {
    it("gives a device's leaf new keys once a week, and says nothing about it", async () => {
      const { server, talk, clients } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      const epoch = server.epoch(talk);
      pass(6);
      await sync(alice);
      await sync(bob);
      expect(server.epoch(talk)).toBe(epoch);

      const before = await privateKeysOf(alice);
      pass(2);
      expect(await sync(alice)).toBe("ready");
      expect(server.epoch(talk)).toBe(epoch + 1);
      const after = await privateKeysOf(alice);
      // Nothing a copy of the old state held opens what comes now.
      expect(after.filter((key) => before.includes(key))).toEqual([]);
      await sync(alice);
      expect(server.epoch(talk)).toBe(epoch + 1);

      // Bob's leaf is Bob's to refresh, on top of Alice's commit.
      expect(await sync(bob)).toBe("ready");
      expect(server.epoch(talk)).toBe(epoch + 2);
      await say(alice, "hi");
      await sync(bob);
      await say(bob, "hi yourself");
      await sync(alice);
      expect(await texts(alice)).toEqual(["hi", "hi yourself"]);
      expect(await texts(bob)).toEqual(["hi", "hi yourself"]);
      for (const c of clients) expect((await c.engine.devices(talk))?.changes).toEqual([]);
    });

    it("refreshes the leaf also with a commit that adds a device", async () => {
      const { server, talk, clients } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice] = clients as [Client];
      const before = await privateKeysOf(alice);
      const phone = await client(server, BOB, "b2", talk);
      await phone.engine.prepare();
      await sync(alice);
      const after = await privateKeysOf(alice);
      expect(after.filter((key) => before.includes(key))).toEqual([]);
      expect(await sync(phone)).toBe("ready");
      await say(phone, "here");
      await sync(alice);
      expect(await texts(alice)).toEqual(["here"]);
    });

    it("does so also while the friend has no device yet", async () => {
      const { server, talk, clients } = await talking([ALICE, "a1"]);
      const [alice] = clients as [Client];
      pass(8);
      expect(await sync(alice)).toBe("ready");
      expect(server.epoch(talk)).toBe(2);
      const bob = await client(server, BOB, "b1", talk);
      await bob.engine.prepare();
      await sync(alice);
      expect(await sync(bob)).toBe("ready");
      await say(bob, "hello");
      await sync(alice);
      expect(await texts(alice)).toEqual(["hello"]);
    });

    // Eight weeks of four devices: a busy machine needs more than the usual five seconds for them.
    it("strands no device that was away over many refreshes", async () => {
      const { server, talk, clients } = await talking(
        [ALICE, "a1"],
        [ALICE, "a2"],
        [BOB, "b1"],
        [BOB, "b2"],
      );
      const [alice, alicePhone, bob, away] = clients as [Client, Client, Client, Client];
      const there = [alice, alicePhone, bob];
      for (const c of clients) await sync(c);
      const epoch = server.epoch(talk);
      const said: string[] = [];
      for (let week = 0; week < 8; week++) {
        pass(8);
        for (const [i, c] of there.entries()) {
          said.push(`week ${week}, from ${i}`);
          await say(c, said.at(-1) as string);
          for (const reader of there) expect(await sync(reader)).toBe("ready");
        }
      }
      // Each of the three refreshed every week, though the fourth was away.
      expect(server.epoch(talk)).toBe(epoch + 8 * 3);

      expect(await sync(away)).toBe("ready");
      expect(await texts(away)).toEqual(said);
      expect((await away.engine.devices(talk))?.changes).toEqual([]);
      // It was never put out of the group, and gives itself new keys now.
      expect(server.epoch(talk)).toBe(epoch + 8 * 3 + 1);
      await say(away, "back");
      for (const c of there) {
        await sync(c);
        expect(await texts(c)).toEqual([...said, "back"]);
      }
    }, 30_000);

    it("comes later when the server takes no commit, and the talk goes on", async () => {
      const { server, talk, clients, apis } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      const epoch = server.epoch(talk);
      pass(8);
      const mend = broken(apis[0] as SecretApi, "commit", () => async () => {
        throw new SecretApiError("RATE_LIMITED");
      });
      expect(await sync(alice)).toBe("ready");
      await say(alice, "still fine");
      mend();
      expect(await sync(alice)).toBe("ready");
      expect(server.epoch(talk)).toBe(epoch + 1);
      await sync(bob);
      expect(await texts(bob)).toEqual(["still fine"]);
    });

    it("knows its own commit when the server's answer got lost", async () => {
      const { server, talk, clients, apis } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      await say(bob, "unread");
      const epoch = server.epoch(talk);
      pass(8);
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const mend = broken(apis[0] as SecretApi, "commit", (commit) => async (...args) => {
        await commit(...args);
        throw new Error("the network went away");
      });
      expect(await sync(alice)).toBe("ready");
      expect(error).toHaveBeenCalledOnce();
      error.mockRestore();
      mend();
      expect(server.epoch(talk)).toBe(epoch + 1);
      expect(await sync(alice)).toBe("ready");
      // It went on from there: no new group, and no second refresh.
      expect(server.epoch(talk)).toBe(epoch + 1);
      await say(alice, "still me");
      await sync(bob);
      expect(await texts(bob)).toEqual(["unread", "still me"]);
      expect(await texts(alice)).toEqual(["unread", "still me"]);
    });
  });

  describe("lifetime of KeyPackages", () => {
    const listed = (server: FakeServer, session: string) =>
      server.usable(server.deviceOf(session)).map((kp) => kp.id);

    it("replaces them after a month, the last one included, and drops the old keys at their end", async () => {
      const { server, clients } = await talking([ALICE, "a1"]);
      const [alice] = clients as [Client];
      const first = listed(server, "a1");
      expect(first).toHaveLength(20);
      pass(28);
      await alice.engine.prepare();
      expect(listed(server, "a1")).toEqual(first);
      pass(3);
      await alice.engine.prepare();
      const second = listed(server, "a1");
      expect(second).toHaveLength(20);
      expect(second.filter((id) => first.includes(id))).toEqual([]);
      // Somebody may have claimed an old one just before.
      const held = async () => (await alice.store.list("kp/")).map(([key]) => key.slice(3)).sort();
      expect(await held()).toEqual([...first, ...second].sort());
      pass(61);
      await alice.engine.prepare();
      expect(await held()).toEqual(expect.not.arrayContaining(first));
    });

    it("replaces those whose private part it lost", async () => {
      const { server, clients } = await talking([ALICE, "a1"]);
      const [alice] = clients as [Client];
      const first = listed(server, "a1");
      await alice.store.write([], [`kp/${first[3]}`]);
      await alice.engine.prepare();
      expect(listed(server, "a1").filter((id) => first.includes(id))).toEqual([]);
    });

    it.each([
      ["the server keeps back", false],
      ["the server hands out all the same", true],
    ])("adds nobody by an expired one that %s, and the others go on", async (_, servesExpired) => {
      const { server, talk, clients } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      // A phone that registered and was never opened again.
      const phone = await client(server, BOB, "b2", talk);
      await phone.engine.prepare();
      pass(91);
      server.servesExpired = servesExpired;
      const laptop = await client(server, BOB, "b3", talk);
      await laptop.engine.prepare();
      expect(await sync(alice)).toBe("ready");
      expect(await sync(bob)).toBe("ready");
      expect(await sync(laptop)).toBe("ready");
      const inGroup = async () =>
        (await alice.engine.devices(talk))?.now.map((d) => d.deviceId).sort();
      const without = ["a1", "b1", "b3"].map((s) => server.deviceOf(s)).sort();
      expect(await inGroup()).toEqual(without);

      // It is opened again: new KeyPackages by itself, and the next device to look adds it.
      await phone.engine.prepare();
      expect(await sync(phone)).toBe("waiting");
      await sync(alice);
      expect(await sync(phone)).toBe("ready");
      expect(await inGroup()).toEqual([...without, server.deviceOf("b2")].sort());
    });

    it("joins by a welcome that waited for longer than the KeyPackage lasted", async () => {
      const { server, talk, clients } = await talking([ALICE, "a1"]);
      const [alice] = clients as [Client];
      const bob = await client(server, BOB, "b1", talk);
      await bob.engine.prepare();
      await sync(alice);
      await say(alice, "are you there?");
      pass(95);
      await bob.engine.prepare();
      expect(await sync(bob)).toBe("ready");
      expect(await texts(bob)).toEqual(["are you there?"]);
      expect((await alice.engine.devices(talk))?.now).toHaveLength(2);
      expect((await bob.engine.devices(talk))?.now).toHaveLength(2);
    });

    it("uses a KeyPackage's private part once, and leaves a last-resort one's key at once", async () => {
      const { server, talk, clients } = await talking([ALICE, "a1"]);
      const [alice] = clients as [Client];
      const bob = await client(server, BOB, "b1", talk);
      await bob.engine.prepare();
      const [used] = listed(server, "b1");
      await sync(alice);
      const epoch = server.epoch(talk);
      await sync(bob);
      expect(await bob.store.get(`kp/${used}`)).toBeUndefined();
      expect(server.epoch(talk)).toBe(epoch);

      const phone = await client(server, BOB, "b2", talk);
      await phone.engine.prepare();
      const last = server.keepLast(server.deviceOf("b2"));
      await sync(alice);
      const added = server.epoch(talk);
      expect(await sync(phone)).toBe("ready");
      expect(server.epoch(talk)).toBe(added + 1);
      expect(await phone.store.get(`kp/${last}`)).toBeDefined();
    });
  });

  describe("the credential check", () => {
    /** Bob's own client puts a leaf into the group that says it is `userId`'s `deviceId`, with a key of Bob's making. */
    async function slipIn(server: FakeServer, bob: Client, userId: string, deviceId: string) {
      const cs = await mls.getCiphersuiteImpl("MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519");
      const made = await mls.generateKeyPackage({
        credential: {
          credentialType: mls.defaultCredentialTypes.basic,
          identity: new TextEncoder().encode(`${userId}:${deviceId}`),
        },
        cipherSuite: cs,
      });
      const state = await groupOf(bob);
      const result = await mls.createCommit({
        context: { cipherSuite: cs, authService: mls.unsafeTestingAuthenticationService },
        state,
        ratchetTreeExtension: true,
        extraProposals: [
          {
            proposalType: mls.defaultProposalTypes.add,
            add: { keyPackage: made.publicPackage },
          },
        ],
      });
      const api = server.session(BOB, "b1");
      const own = server.deviceOf("b1");
      const epoch = server.epoch(bob.conversationId);
      const last = (await api.listCommits(bob.conversationId, epoch - 1))[0]?.commit;
      await api.commit(
        bob.conversationId,
        own,
        epoch,
        encodeEnvelope({
          kind: "commit",
          committer: own,
          members: decodeEnvelope(last as Uint8Array)?.members ?? [],
          mls: mls.encode(mls.mlsMessageEncoder, result.commit),
        }),
        [],
      );
    }

    it.each([
      ["that never was", "0c000000-0000-4000-8000-00000000000c"],
      ["with a name that is no id", "phone"],
    ])("takes no leaf in the other person's name for a device %s", async (_, deviceId) => {
      const { server, talk, clients } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      await say(bob, "read before");
      await sync(alice);
      await slipIn(server, bob, ALICE, deviceId);
      expect(await sync(alice)).toBe("ready");
      const now = (await alice.engine.devices(talk))?.now.map((d) => d.deviceId);
      expect(now?.sort()).toEqual([server.deviceOf("a1"), server.deviceOf("b1")].sort());
      // It was not even in for the moment until somebody takes it out.
      expect((await alice.engine.devices(talk))?.changes).toEqual([]);
      expect(await texts(alice)).toEqual(["read before"]);
      await sync(bob);
      await say(bob, "after");
      await sync(alice);
      expect(await texts(alice)).toEqual(["read before", "after"]);
    });

    it("reads commits about devices that came and went while it was away", async () => {
      const { server, talk, clients, apis } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      const phone = await client(server, ALICE, "a2", talk);
      await phone.engine.prepare();
      await sync(alice);
      await sync(phone);
      await say(phone, "from a phone you never heard of");
      server.signOut("a2");
      await sync(alice);
      await say(alice, "it is gone");
      const epoch = server.epoch(talk);

      // Without an answer about the phone nothing is decided: it is asked again.
      const mend = broken(apis[1] as SecretApi, "listDeviceKeys", () => async () => {
        throw new Error("the network went away");
      });
      await expect(sync(bob)).rejects.toThrow("the network went away");
      mend();
      expect(await sync(bob)).toBe("ready");
      expect(await texts(bob)).toEqual(["from a phone you never heard of", "it is gone"]);
      expect(server.epoch(talk)).toBe(epoch);
      expect((await bob.engine.devices(talk))?.changes.map((x) => [x.change, x.userId])).toEqual([
        ["joined", ALICE],
        ["left", ALICE],
      ]);
    });
  });

  describe("safety numbers", () => {
    const number = async (c: Client) => (await c.engine.safety(c.conversationId))?.digits;
    const codeOf = async (c: Client) => (await c.engine.safety(c.conversationId))?.code as string;
    const compare = async (c: Client, other: Client) =>
      c.engine.compare(c.conversationId, await codeOf(other));
    const mark = async (c: Client) => (await c.engine.devices(c.conversationId))?.compared;

    it("are the same on both sides while the devices stay, through new keys and a group started over", async () => {
      const { server, talk, clients } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      const first = await number(alice);
      expect(first).toMatch(/^\d{60}$/);
      expect(await number(bob)).toBe(first);
      expect(await compare(alice, bob)).toBe("same");
      const at = Date.now();

      pass(8);
      const epoch = server.epoch(talk);
      await sync(alice);
      await sync(bob);
      expect(server.epoch(talk)).toBeGreaterThan(epoch);
      await say(bob, "hi");
      await sync(alice);
      await bob.store.write([], [`group/${talk}`]);
      await sync(bob);
      await sync(alice);
      expect(await number(alice)).toBe(first);
      expect(await number(bob)).toBe(first);
      expect(await mark(alice)).toEqual({ at, current: true });
      // Only who compared has the mark: nobody else hears of it.
      expect(await mark(bob)).toBeUndefined();
    });

    it("change with every device that joins, leaves or is replaced, and the mark goes for good", async () => {
      const { server, clients, talk } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      const first = await number(alice);
      expect(await compare(alice, bob)).toBe("same");
      const at = Date.now();

      const phone = await client(server, BOB, "b2", talk);
      await phone.engine.prepare();
      await sync(alice);
      await sync(bob);
      await sync(phone);
      const three = await number(alice);
      expect(three).not.toBe(first);
      expect([await number(bob), await number(phone)]).toEqual([three, three]);
      expect(await mark(alice)).toEqual({ at, current: false });

      // The device is gone and the number is the old one again, but the talk was read by another meanwhile.
      server.signOut("b2");
      await sync(alice);
      expect(await number(alice)).toBe(first);
      expect(await mark(alice)).toEqual({ at, current: false });
      await sync(bob);
      expect(await compare(alice, bob)).toBe("same");
      expect((await mark(alice))?.current).toBe(true);

      // Replaced: Bob signs out and in again.
      server.signOut("b1");
      const again = await client(server, BOB, "b1", talk);
      await again.engine.prepare();
      await sync(alice);
      await sync(again);
      expect(await number(alice)).not.toBe(first);
      expect(await number(again)).toBe(await number(alice));
      expect((await mark(alice))?.current).toBe(false);
    });

    it("lose the mark also when it is one's own device that is a new one", async () => {
      const { server, clients } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      expect(await compare(alice, bob)).toBe("same");
      const before = await number(alice);
      server.signOut("a1");
      // Bob takes the old one out; Alice's phone registers anew, and Bob lets that one in.
      await sync(bob);
      expect(await sync(alice)).toBe("waiting");
      expect(await number(alice)).toBeUndefined();
      await sync(bob);
      expect(await sync(alice)).toBe("ready");
      expect((await mark(alice))?.current).toBe(false);
      expect(await number(alice)).not.toBe(before);
      expect(await number(alice)).toBe(await number(bob));
    });

    it("differ when the server shows two people different devices", async () => {
      // The server as the one in the middle: each side is given a device of the server's own making
      // as the other person's, and neither list names the other's real one.
      const real = new FakeServer();
      const talk = real.talk(ALICE, BOB);
      const forged = new FakeServer();
      expect(forged.talk(ALICE, BOB)).toBe(talk);
      const alice = await client(real, ALICE, "a1", talk);
      const falseBob = await client(real, BOB, "middle", talk);
      const falseAlice = await client(forged, ALICE, "middle", talk);
      const bob = await client(forged, BOB, "b1", talk);
      for (const c of [falseBob, bob]) await c.engine.prepare();
      for (const c of [alice, falseBob, falseAlice, bob]) expect(await sync(c)).toBe("ready");

      expect(await number(alice)).toBe(await number(falseBob));
      expect(await compare(alice, bob)).toBe("different");
      expect(await compare(bob, alice)).toBe("different");
      expect([await mark(alice), await mark(bob)]).toEqual([undefined, undefined]);
    });

    it("differ when one side's group holds a leaf the other's does not", async () => {
      const { server, clients, talk } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      expect(await compare(alice, bob)).toBe("same");
      const before = await mark(alice);
      const phone = await client(server, BOB, "b2", talk);
      await phone.engine.prepare();
      await sync(bob);
      expect(await compare(alice, bob)).toBe("different");
      // It marks nothing, takes nothing back and stops nothing.
      expect(await mark(alice)).toEqual(before);
      await say(alice, "still here");
      expect(await compare(alice, bob)).toBe("same");
      expect((await texts(alice)).at(-1)).toBe("still here");
    });

    it("count a leaf that names nobody", async () => {
      const { server, clients } = await talking([ALICE, "a1"], [BOB, "b1"]);
      const [alice, bob] = clients as [Client, Client];
      const state = await groupOf(bob);
      const cs = await mls.getCiphersuiteImpl("MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519");
      const made = await mls.generateKeyPackage({
        credential: {
          credentialType: mls.defaultCredentialTypes.basic,
          identity: new TextEncoder().encode("nobody"),
        },
        cipherSuite: cs,
      });
      const { newState } = await mls.createCommit({
        context: { cipherSuite: cs, authService: mls.unsafeTestingAuthenticationService },
        state,
        extraProposals: [
          { proposalType: mls.defaultProposalTypes.add, add: { keyPackage: made.publicPackage } },
        ],
      });
      const key = `group/${bob.conversationId}`;
      const record = await bob.store.get<object>(key);
      await bob.store.write([
        [key, { ...record, state: mls.encode(mls.clientStateEncoder, newState) }],
      ]);
      expect(await compare(alice, bob)).toBe("different");
      expect(server.epoch(alice.conversationId)).toBe(1);
    });

    it("are there once both people have a device, and a code that is none of this talk's marks nothing", async () => {
      const server = new FakeServer();
      const talk = server.talk(ALICE, BOB);
      const alice = await client(server, ALICE, "a1", talk);
      const { clients } = await talking([ALICE, "x1"], [BOB, "x2"]);
      const elsewhere = clients[0] as Client;
      expect(await alice.engine.safety(talk)).toBeUndefined();
      await sync(alice);
      expect(await alice.engine.safety(talk)).toBeUndefined();
      expect(await alice.engine.compare(talk, await codeOf(elsewhere))).toBe("notReady");

      const bob = await client(server, BOB, "b1", talk);
      await bob.engine.prepare();
      await sync(alice);
      const code = await codeOf(alice);
      const parts = code.split(":");
      const other = [parts[0], parts[1], "0".repeat(16), parts[3]].join(":");
      expect(await alice.engine.compare(talk, other)).toBe("otherTalk");
      expect(await alice.engine.compare(talk, code.replace(":1:", ":2:"))).toBe("version");
      expect(await alice.engine.compare(talk, "https://tokuly.example")).toBe("unknown");
      expect(await mark(alice)).toBeUndefined();
    });
  });
});
