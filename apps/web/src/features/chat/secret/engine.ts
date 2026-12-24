/**
 * The secret-talk client: MLS (RFC 9420, via ts-mls) on top of the server's
 * delivery service (`SecretTalkService`). Loaded only when a secret talk is
 * opened (see `runtime.ts`).
 *
 * A device is one browser session of an account. It registers a signature
 * key, keeps KeyPackages on the server for others to add it, and for each
 * secret talk holds the MLS group state in its store. The server keeps the
 * group's epoch and accepts one commit per epoch; every client walks the
 * conversation's messages in order, applying commits between them, so each
 * message is decrypted in the epoch it was made in, once, and what it said is
 * kept in the store (MLS keys are used up on reading).
 *
 * A device that holds no state for a group waits for a welcome. When nobody
 * who could add it is left (every device of the group signed out, or its own
 * state was lost), it restarts the group: a fresh group with every live
 * device, which the others join from their welcomes. Messages already read
 * stay readable; a new device cannot read what came before it.
 */
import * as mls from "ts-mls";
import { decodePayload, encodePayload, isControl, type Payload } from "./payload";
import type { SecretStore } from "./store";

const SUITE = "MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519";
/** KeyPackages a device keeps on the server; it tops up below `REFILL_BELOW`. */
const KEY_PACKAGES = 20;
const REFILL_BELOW = 10;
/** A claimed KeyPackage's private part is kept this long for its welcome. */
const CLAIMED_KEPT_MS = 7 * 24 * 3600 * 1000;
const PAGE = 100;

// ───────────────────────────── the server, as the engine sees it ─────────────────────────────

export interface WireMessage {
  id: string;
  seq: number;
  senderId: string;
  clientId: string;
  deleted: boolean;
  encrypted?: { ciphertext: Uint8Array; epoch: number; deviceId: string; control: boolean };
}

export interface MessagePage {
  messages: WireMessage[];
  olderCursor: string;
  hasOlder: boolean;
  newerCursor: string;
  hasNewer: boolean;
}

export interface GroupDevice {
  deviceId: string;
  userId: string;
  signatureKey: Uint8Array;
}

export interface ServerGroup {
  epoch: number;
  devices: GroupDevice[];
  open: boolean;
}

export interface Claimed {
  deviceId: string;
  keyPackageId: string;
  keyPackage: Uint8Array;
}

export interface WelcomeOut {
  deviceId: string;
  keyPackageId: string;
  welcome: Uint8Array;
}

export interface WelcomeIn {
  conversationId: string;
  epoch: number;
  keyPackageId: string;
  welcome: Uint8Array;
}

/** `SecretTalkService` and the message list, in plain types. Errors are `SecretApiError`s. */
export interface SecretApi {
  registerDevice(signatureKey: Uint8Array): Promise<string>;
  /** The ids of the caller's live devices. */
  listDevices(): Promise<string[]>;
  /** Every KeyPackage id of the device on the server after the upload, the new ones last. */
  uploadKeyPackages(deviceId: string, keyPackages: Uint8Array[]): Promise<string[]>;
  getGroup(conversationId: string): Promise<ServerGroup>;
  claimKeyPackages(
    conversationId: string,
    deviceId: string,
    deviceIds: string[],
  ): Promise<Claimed[]>;
  commit(
    conversationId: string,
    deviceId: string,
    epoch: number,
    commit: Uint8Array,
    welcomes: WelcomeOut[],
  ): Promise<number>;
  /** The device's state is at `epoch` and stored: it needs no earlier commit. */
  reportEpoch(conversationId: string, deviceId: string, epoch: number): Promise<void>;
  listCommits(
    conversationId: string,
    fromEpoch: number,
  ): Promise<Array<{ epoch: number; commit: Uint8Array }>>;
  listWelcomes(deviceId: string): Promise<WelcomeIn[]>;
  deleteWelcome(deviceId: string, conversationId: string): Promise<void>;
  sendEncrypted(
    conversationId: string,
    clientId: string,
    deviceId: string,
    epoch: number,
    ciphertext: Uint8Array,
    control: boolean,
  ): Promise<WireMessage>;
  /** Messages unsent after number `after`, in the order that happened. */
  listUnsent(
    conversationId: string,
    after: number,
  ): Promise<{ messageIds: string[]; last: number; hasMore: boolean }>;
  listMessages(
    conversationId: string,
    position: { before?: string; after?: string },
    limit: number,
  ): Promise<MessagePage>;
}

export class SecretApiError extends Error {
  constructor(
    readonly reason: string,
    message = reason,
  ) {
    super(message);
    this.name = "SecretApiError";
  }
}

const reasonOf = (error: unknown) => (error instanceof SecretApiError ? error.reason : undefined);

// ───────────────────────────── what is kept ─────────────────────────────

/** What a message said, as this device read it. */
export type Plain =
  | { kind: "message"; sender: string; seq: number; payload: Payload }
  /** `before`: sent before this device was in the group; `failed`: could not be read. */
  | { kind: "unreadable"; why: "before" | "failed" };

/** A device in the group, as the group's own state names it. */
export interface TalkDevice {
  deviceId: string;
  userId: string;
}

/** A device came into the group or left it, with the server's epoch it did so in. */
export interface DeviceChange extends TalkDevice {
  epoch: number;
  change: "joined" | "left";
  /** When this browser saw it. */
  at: number;
}

/**
 * Which devices read a talk, from the group's state (what messages are encrypted
 * to) and not from what the server says, and what changed about them since this
 * browser is in it.
 */
export interface TalkDevices {
  now: TalkDevice[];
  changes: DeviceChange[];
}

export type SyncStatus =
  /** The device is in the group and has read everything. */
  | "ready"
  /** Waiting to be added by another device of the group. */
  | "waiting"
  /** Not accepted yet (or read-only): there is no group to be in. */
  | "pending";

interface DeviceRecord {
  id: string;
  signKey: Uint8Array;
  publicKey: Uint8Array;
}

interface KeyPackageRecord {
  pub: Uint8Array;
  priv: Uint8Array;
  at: number;
}

interface GroupRecord {
  state: Uint8Array;
  /** The server's epoch this state is in (not the MLS epoch: a restart starts that again). */
  epoch: number;
  /** The epoch this device joined in; earlier messages are not for it. */
  joined: number;
  /** Where reading continues; unset right after joining. */
  cursor?: string;
  /** Device ids in the group. */
  members: string[];
  /** The epoch the server was last told this device is at. */
  reported?: number;
}

interface PendingRecord {
  epoch: number;
  state: Uint8Array;
  members: string[];
}

interface KnownKey {
  userId: string;
  key: Uint8Array;
}

const K = {
  device: "device",
  keyPackage: (id: string) => `kp/${id}`,
  group: (conversationId: string) => `group/${conversationId}`,
  pending: (conversationId: string) => `pending/${conversationId}`,
  outgoing: (conversationId: string, clientId: string) => `out/${conversationId}/${clientId}`,
  plain: (conversationId: string, messageId = "") => `plain/${conversationId}/${messageId}`,
  key: (deviceId: string) => `keys/${deviceId}`,
  devices: (conversationId: string) => `devices/${conversationId}`,
  /** Up to which number this device dropped what was unsent. */
  unsent: (conversationId: string) => `unsent/${conversationId}`,
};

// ───────────────────────────── commit envelope ─────────────────────────────

/**
 * What the server stores per epoch: the MLS commit plus, readable by
 * everyone, who made it and which devices the group then has (so a device
 * without state can tell whether anyone is left to add it). A restart carries
 * no MLS commit: its welcomes start the new group.
 */
interface Envelope {
  kind: "commit" | "restart";
  committer: string;
  members: string[];
  mls: Uint8Array;
}

function uuidBytes(id: string): Uint8Array {
  const hex = id.replaceAll("-", "");
  if (!/^[0-9a-f]{32}$/i.test(hex)) throw new Error("not a uuid");
  return Uint8Array.from({ length: 16 }, (_, i) =>
    Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16),
  );
}

function uuidString(bytes: Uint8Array): string {
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function encodeEnvelope(envelope: Envelope): Uint8Array {
  const out = new Uint8Array(3 + 16 + 16 * envelope.members.length + envelope.mls.length);
  out[0] = 1;
  out[1] = envelope.kind === "restart" ? 1 : 0;
  out.set(uuidBytes(envelope.committer), 2);
  out[18] = envelope.members.length;
  envelope.members.forEach((id, i) => {
    out.set(uuidBytes(id), 19 + 16 * i);
  });
  out.set(envelope.mls, 19 + 16 * envelope.members.length);
  return out;
}

export function decodeEnvelope(bytes: Uint8Array): Envelope | undefined {
  if (bytes.length < 19 || bytes[0] !== 1 || (bytes[1] !== 0 && bytes[1] !== 1)) return undefined;
  const count = bytes[18] ?? 0;
  const start = 19 + 16 * count;
  if (bytes.length < start) return undefined;
  return {
    kind: bytes[1] === 1 ? "restart" : "commit",
    committer: uuidString(bytes.subarray(2, 18)),
    members: Array.from({ length: count }, (_, i) =>
      uuidString(bytes.subarray(19 + 16 * i, 35 + 16 * i)),
    ),
    mls: bytes.slice(start),
  };
}

// ───────────────────────────── helpers ─────────────────────────────

const text = new TextEncoder();
const untext = new TextDecoder();

function identityOf(credential: mls.Credential): { userId: string; deviceId: string } | undefined {
  if (credential.credentialType !== mls.defaultCredentialTypes.basic || !("identity" in credential))
    return undefined;
  const [userId, deviceId, extra] = untext.decode(credential.identity).split(":");
  if (!userId || !deviceId || extra !== undefined) return undefined;
  return { userId, deviceId };
}

function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && a.every((byte, i) => byte === b[i]);
}

interface Leaf {
  leafIndex: number;
  userId: string;
  deviceId: string;
}

function leavesOf(state: mls.ClientState): Leaf[] {
  const leaves: Leaf[] = [];
  state.ratchetTree.forEach((node, nodeIndex) => {
    if (node?.nodeType !== mls.nodeTypes.leaf) return;
    const identity = identityOf(node.leaf.credential);
    if (identity) leaves.push({ leafIndex: nodeIndex / 2, ...identity });
  });
  return leaves;
}

/** The message an entry is an edit of. */
const editedBy = (plain: Plain): string | undefined =>
  plain.kind === "message" && plain.payload.t === "edit" ? plain.payload.target : undefined;

/** The devices of the group once it is at `state`; the browser's own coming in is no news to its person. */
function devicesAfter(
  before: TalkDevices | undefined,
  state: mls.ClientState,
  epoch: number,
  own: string,
  at: number,
): TalkDevices {
  const now = leavesOf(state).map(({ deviceId, userId }) => ({ deviceId, userId }));
  if (!before) return { now, changes: [] };
  const has = (list: TalkDevice[], id: string) => list.some((device) => device.deviceId === id);
  const joined = now.filter((d) => d.deviceId !== own && !has(before.now, d.deviceId));
  const left = before.now.filter((d) => !has(now, d.deviceId));
  if (!joined.length && !left.length) return { now, changes: before.changes };
  const said = (change: DeviceChange["change"]) => (device: TalkDevice) => ({
    ...device,
    epoch,
    change,
    at,
  });
  return {
    now,
    changes: [...before.changes, ...left.map(said("left")), ...joined.map(said("joined"))],
  };
}

const encodeState = (state: mls.ClientState) => mls.encode(mls.clientStateEncoder, state);

function decodeState(bytes: Uint8Array): mls.ClientState {
  const state = mls.decode(mls.clientStateDecoder, bytes);
  if (!state) throw new Error("unreadable group state");
  return state;
}

const clientConfig: mls.ClientConfig = {
  keyRetentionConfig: { ...mls.defaultKeyRetentionConfig, retainKeysForEpochs: 8 },
  lifetimeConfig: mls.defaultLifetimeConfig,
  keyPackageEqualityConfig: mls.defaultKeyPackageEqualityConfig,
  paddingConfig: mls.defaultPaddingConfig,
};

type Lock = <T>(work: () => Promise<T>) => Promise<T>;

export interface EngineOptions {
  api: SecretApi;
  store: SecretStore;
  /** The signed-in account. */
  userId: string;
  /** Runs work alone across this account's tabs (Web Locks in the browser). */
  lock?: Lock;
  now?: () => number;
  /** Told whenever what a talk's messages say changed. */
  onPlain?: (conversationId: string, puts: Array<[string, Plain]>, removed: string[]) => void;
  /** Told whenever the devices of a talk changed. */
  onDevices?: (conversationId: string, devices: TalkDevices) => void;
}

/** One group being read or changed, written back with `flush`. */
interface Live {
  conversationId: string;
  members: Set<string>;
  record: GroupRecord;
  state: mls.ClientState;
  context: mls.MlsContext;
  device: DeviceRecord;
  devices: TalkDevices;
  known: Set<string>;
  commits: Array<{ epoch: number; commit: Uint8Array }>;
  puts: Array<[string, Plain]>;
  removed: string[];
  deletes: string[];
  dropped: boolean;
}

export class SecretEngine {
  private chain: Promise<unknown> = Promise.resolve();

  private constructor(
    private readonly options: EngineOptions,
    private readonly cs: mls.CiphersuiteImpl,
  ) {}

  static async create(options: EngineOptions): Promise<SecretEngine> {
    return new SecretEngine(options, await mls.getCiphersuiteImpl(SUITE));
  }

  private get api() {
    return this.options.api;
  }

  private get store() {
    return this.options.store;
  }

  private now() {
    return this.options.now?.() ?? Date.now();
  }

  /** Runs one operation at a time, in this tab and (with `lock`) across tabs. */
  private run<T>(work: () => Promise<T>): Promise<T> {
    const lock = this.options.lock ?? ((inner) => inner());
    const next = this.chain.then(() => lock(work));
    this.chain = next.catch(() => {});
    return next;
  }

  // ───────────── public ─────────────

  /**
   * Brings one secret talk up to date: joins or restarts the group when the
   * device has none, reads every new message, and adds or removes devices so
   * the group matches the server's list. What was unsent goes first, so it goes
   * whatever becomes of the rest. `members` are the talk's two people.
   */
  sync(conversationId: string, members: string[]): Promise<SyncStatus> {
    return this.run(async () => {
      await this.dropUnsent(conversationId);
      return this.withDevice(async (device) => {
        const status = await this.syncNow(conversationId, new Set(members), device);
        await this.report(conversationId, device);
        return status;
      });
    });
  }

  /** Encrypts and sends one payload; returns the stored message. */
  send(
    conversationId: string,
    members: string[],
    clientId: string,
    payload: Payload,
  ): Promise<WireMessage> {
    return this.run(() =>
      this.withDevice((device) =>
        this.sendNow(conversationId, new Set(members), device, clientId, payload),
      ),
    );
  }

  /** What this device read of a talk, by message id. */
  async read(conversationId: string): Promise<Map<string, Plain>> {
    const prefix = K.plain(conversationId);
    const entries = await this.store.list<Plain>(prefix);
    return new Map(entries.map(([key, plain]) => [key.slice(prefix.length), plain]));
  }

  /** Which devices read a talk, as this device last saw it; `undefined` before it was in the group. */
  devices(conversationId: string): Promise<TalkDevices | undefined> {
    return this.store.get<TalkDevices>(K.devices(conversationId));
  }

  /** Drops what the messages said that were unsent since this device last asked, read long ago or not. */
  forgetUnsent(conversationId: string): Promise<void> {
    return this.run(() => this.dropUnsent(conversationId));
  }

  /** Drops what these messages said: they were unsent just now. */
  forget(conversationId: string, messageIds: string[]): Promise<void> {
    return this.run(() => this.drop(conversationId, messageIds, []));
  }

  /** Makes sure the device exists and has KeyPackages for others to add it. */
  prepare(): Promise<void> {
    return this.run(() =>
      this.withDevice(async (device) => {
        await this.refill(device);
      }),
    );
  }

  // ───────────── unsending ─────────────

  private async dropUnsent(conversationId: string): Promise<void> {
    const key = K.unsent(conversationId);
    let after = (await this.store.get<number>(key)) ?? 0;
    for (;;) {
      const page = await this.api.listUnsent(conversationId, after);
      if (page.messageIds.length)
        await this.drop(conversationId, page.messageIds, [[key, page.last]]);
      after = page.last;
      if (!page.hasMore) return;
    }
  }

  /** What the messages said goes, with the edits of them, which say it too; `puts` in the same write. */
  private async drop(
    conversationId: string,
    messageIds: string[],
    puts: Array<[string, unknown]>,
  ): Promise<void> {
    const prefix = K.plain(conversationId);
    const gone = new Set(messageIds);
    const removed = (await this.store.list<Plain>(prefix))
      .map(([key, plain]) => ({ id: key.slice(prefix.length), plain }))
      .filter(({ id, plain }) => gone.has(id) || gone.has(editedBy(plain) ?? ""))
      .map(({ id }) => id);
    if (!removed.length && !puts.length) return;
    await this.store.write(
      puts,
      removed.map((id) => K.plain(conversationId, id)),
    );
    if (removed.length) this.options.onPlain?.(conversationId, [], removed);
  }

  // ───────────── device ─────────────

  private credential(device: DeviceRecord): mls.Credential {
    return {
      credentialType: mls.defaultCredentialTypes.basic,
      identity: text.encode(`${this.options.userId}:${device.id}`),
    };
  }

  private async device(): Promise<DeviceRecord> {
    const held = await this.store.get<DeviceRecord>(K.device);
    if (held) return held;
    const keys = await mls.generateSignatureKeyPair(this.cs);
    const id = await this.api.registerDevice(keys.publicKey);
    const device = { id, signKey: keys.signKey, publicKey: keys.publicKey };
    await this.store.write([[K.device, device]]);
    await this.refill(device);
    return device;
  }

  /**
   * Runs work with the device. When the server no longer knows the device
   * (it was removed from another device, or swept), this browser starts over
   * as a new one: groups are joined again, what was read stays.
   */
  private async withDevice<T>(work: (device: DeviceRecord) => Promise<T>): Promise<T> {
    const device = await this.device();
    try {
      return await work(device);
    } catch (error) {
      if (reasonOf(error) !== "DEVICE_NOT_FOUND") throw error;
      if ((await this.api.listDevices()).includes(device.id)) throw error;
      await this.forgetDevice();
      return work(await this.device());
    }
  }

  private async forgetDevice(): Promise<void> {
    const keys = await Promise.all(
      ["kp/", "group/", "pending/", "out/"].map((prefix) => this.store.list(prefix)),
    );
    await this.store.write([], [K.device, ...keys.flat().map(([key]) => key)]);
  }

  private async refill(device: DeviceRecord): Promise<void> {
    let onServer = await this.api.uploadKeyPackages(device.id, []);
    const puts: Array<[string, KeyPackageRecord]> = [];
    if (onServer.length < REFILL_BELOW) {
      const made = await Promise.all(
        Array.from({ length: KEY_PACKAGES - onServer.length }, () =>
          mls.generateKeyPackageWithKey({
            credential: this.credential(device),
            cipherSuite: this.cs,
            signatureKeyPair: { signKey: device.signKey, publicKey: device.publicKey },
          }),
        ),
      );
      const pubs = made.map((pair) => mls.encode(mls.keyPackageEncoder, pair.publicPackage));
      onServer = await this.api.uploadKeyPackages(device.id, pubs);
      const fresh = onServer.slice(-made.length);
      made.forEach((pair, i) => {
        const id = fresh[i];
        if (id)
          puts.push([
            K.keyPackage(id),
            {
              pub: pubs[i] as Uint8Array,
              priv: mls.encode(mls.privateKeyPackageEncoder, pair.privatePackage),
              at: this.now(),
            },
          ]);
      });
    }
    // Private parts of KeyPackages someone claimed are kept a while for their welcome.
    const listed = new Set(onServer);
    const stale = (await this.store.list<KeyPackageRecord>("kp/"))
      .filter(
        ([key, record]) => !listed.has(key.slice(3)) && record.at < this.now() - CLAIMED_KEPT_MS,
      )
      .map(([key]) => key);
    if (puts.length || stale.length) await this.store.write(puts, stale);
  }

  // ───────────── MLS context ─────────────

  /**
   * The group as the server lists it, each device with the key and the person first learnt for
   * it. A device keeps its key for life (a browser that makes a new one registers a new device), so
   * another key under a known id is refused: nothing signed with it is ever added.
   */
  private async group(conversationId: string): Promise<ServerGroup> {
    const group = await this.api.getGroup(conversationId);
    const learnt = await Promise.all(
      group.devices.map((device) => this.store.get<KnownKey>(K.key(device.deviceId))),
    );
    const fresh = group.devices.filter((_, i) => !learnt[i]);
    if (fresh.length)
      await this.store.write(
        fresh.map((device) => [
          K.key(device.deviceId),
          { userId: device.userId, key: device.signatureKey },
        ]),
      );
    return {
      ...group,
      devices: group.devices.map((device, i) => {
        const known = learnt[i];
        return known ? { ...device, userId: known.userId, signatureKey: known.key } : device;
      }),
    };
  }

  /**
   * The authentication service: a member's credential names one of the
   * talk's two people and one of their devices, with the signature key the
   * server published for it (devices already gone are checked by person only).
   */
  private async context(members: Set<string>): Promise<mls.MlsContext> {
    const known = new Map(
      (await this.store.list<KnownKey>("keys/")).map(([key, value]) => [key.slice(5), value]),
    );
    const authService: mls.AuthenticationService = {
      batchSize: 32,
      async validateCredentialBatch(batches) {
        for (const item of batches.flat()) {
          const identity = identityOf(item.credential);
          if (!identity || !members.has(identity.userId))
            return { kind: "error", error: "credential of someone outside the talk" };
          const key = known.get(identity.deviceId);
          if (
            key &&
            (key.userId !== identity.userId || !equalBytes(key.key, item.signaturePublicKey))
          )
            return { kind: "error", error: "signature key does not match the device" };
        }
        return { kind: "ok" };
      },
    };
    return { cipherSuite: this.cs, authService, clientConfig };
  }

  // ───────────── sync ─────────────

  private async syncNow(
    conversationId: string,
    members: Set<string>,
    device: DeviceRecord,
  ): Promise<SyncStatus> {
    members.add(this.options.userId);
    for (let attempt = 0; attempt < 5; attempt++) {
      const group = await this.group(conversationId);
      const record = await this.store.get<GroupRecord>(K.group(conversationId));
      if (!record) {
        if (await this.join(conversationId, members, device)) continue;
        if (!group.open) return "pending";
        if (!(await this.shouldRestart(conversationId, group, device))) return "waiting";
        await this.restart(conversationId, members, group, device);
        continue;
      }
      const live = await this.open(conversationId, members, record, device);
      await this.advance(live, group);
      if (live.dropped) continue;
      if (!group.open || live.record.epoch !== group.epoch) {
        if (live.record.epoch === group.epoch) return "ready";
        continue;
      }
      if ((await this.reconcile(live, group)) === "stale") continue;
      return "ready";
    }
    return (await this.store.get(K.group(conversationId))) ? "ready" : "waiting";
  }

  /** Tells the server which commits this device is past. A failure is tried again on the next sync. */
  private async report(conversationId: string, device: DeviceRecord): Promise<void> {
    const key = K.group(conversationId);
    const record = await this.store.get<GroupRecord>(key);
    if (!record || record.reported === record.epoch) return;
    try {
      await this.api.reportEpoch(conversationId, device.id, record.epoch);
    } catch {
      return;
    }
    await this.store.write([[key, { ...record, reported: record.epoch }]]);
  }

  private async open(
    conversationId: string,
    members: Set<string>,
    record: GroupRecord,
    device: DeviceRecord,
  ): Promise<Live> {
    const prefix = K.plain(conversationId);
    const known = new Set((await this.store.list(prefix)).map(([key]) => key.slice(prefix.length)));
    const state = decodeState(record.state);
    const devices =
      (await this.store.get<TalkDevices>(K.devices(conversationId))) ??
      devicesAfter(undefined, state, record.epoch, device.id, this.now());
    return {
      conversationId,
      members,
      record,
      state,
      devices,
      context: await this.context(members),
      device,
      known,
      commits: [],
      puts: [],
      removed: [],
      deletes: [],
      dropped: false,
    };
  }

  /** Writes a group's progress, with what was read on the way, in one transaction. */
  private async flush(live: Live): Promise<void> {
    const puts: Array<[string, unknown]> = live.puts.map(([id, plain]) => [
      K.plain(live.conversationId, id),
      plain,
    ]);
    const deletes = [
      ...live.deletes,
      ...live.removed.map((id) => K.plain(live.conversationId, id)),
    ];
    if (live.dropped) deletes.push(K.group(live.conversationId));
    else
      puts.push([K.group(live.conversationId), { ...live.record, state: encodeState(live.state) }]);
    puts.push([K.devices(live.conversationId), live.devices]);
    await this.store.write(puts, deletes);
    this.options.onDevices?.(live.conversationId, live.devices);
    if (live.puts.length || live.removed.length)
      this.options.onPlain?.(live.conversationId, live.puts, live.removed);
    live.puts = [];
    live.removed = [];
    live.deletes = [];
  }

  /** The group entered anew (joined or started over): its state and its devices, as one write. */
  private async enter(
    conversationId: string,
    device: DeviceRecord,
    state: mls.ClientState,
    epoch: number,
  ): Promise<void> {
    const devices = devicesAfter(
      await this.devices(conversationId),
      state,
      epoch,
      device.id,
      this.now(),
    );
    const record: GroupRecord = {
      state: encodeState(state),
      epoch,
      joined: epoch,
      members: devices.now.map((d) => d.deviceId),
    };
    await this.store.write(
      [
        [K.group(conversationId), record],
        [K.devices(conversationId), devices],
      ],
      [K.pending(conversationId)],
    );
    this.options.onDevices?.(conversationId, devices);
  }

  /** The live group is at a new state and epoch: notes which devices that added or removed. */
  private moved(live: Live): void {
    live.devices = devicesAfter(
      live.devices,
      live.state,
      live.record.epoch,
      live.device.id,
      this.now(),
    );
  }

  private async join(
    conversationId: string,
    members: Set<string>,
    device: DeviceRecord,
  ): Promise<boolean> {
    const welcomes = (await this.api.listWelcomes(device.id)).filter(
      (welcome) => welcome.conversationId === conversationId,
    );
    let joined = false;
    for (const welcome of welcomes) {
      const keyPackage = await this.store.get<KeyPackageRecord>(K.keyPackage(welcome.keyPackageId));
      let state: mls.ClientState | undefined;
      if (keyPackage && !joined) {
        try {
          const message = mls.decode(mls.mlsMessageDecoder, welcome.welcome);
          const pub = mls.decode(mls.keyPackageDecoder, keyPackage.pub);
          const priv = mls.decode(mls.privateKeyPackageDecoder, keyPackage.priv);
          if (message?.wireformat === mls.wireformats.mls_welcome && pub && priv)
            state = await mls.joinGroup({
              context: await this.context(members),
              welcome: message.welcome,
              keyPackage: pub,
              privateKeys: priv,
            });
        } catch {
          state = undefined;
        }
      }
      if (state) {
        await this.enter(conversationId, device, state, welcome.epoch);
        joined = true;
      }
      await this.api.deleteWelcome(device.id, conversationId);
    }
    return joined;
  }

  /**
   * Whether a device without state starts the group over: when there is no
   * group yet, when it was in the group itself (and lost its state), or when
   * none of the group's devices is left to add it.
   */
  private async shouldRestart(
    conversationId: string,
    group: ServerGroup,
    device: DeviceRecord,
  ): Promise<boolean> {
    if (group.epoch === 0) return true;
    const last = (await this.api.listCommits(conversationId, group.epoch - 1))[0];
    const envelope =
      last && last.epoch === group.epoch - 1 ? decodeEnvelope(last.commit) : undefined;
    if (!envelope || envelope.members.includes(device.id)) return true;
    const live = new Set(group.devices.map((d) => d.deviceId));
    return !envelope.members.some((id) => live.has(id));
  }

  private async restart(
    conversationId: string,
    members: Set<string>,
    group: ServerGroup,
    device: DeviceRecord,
  ): Promise<void> {
    const context = await this.context(members);
    const own = await mls.generateKeyPackageWithKey({
      credential: this.credential(device),
      cipherSuite: this.cs,
      signatureKeyPair: { signKey: device.signKey, publicKey: device.publicKey },
    });
    const state = await mls.createGroup({
      context,
      groupId: crypto.getRandomValues(new Uint8Array(16)),
      keyPackage: own.publicPackage,
      privateKeyPackage: own.privatePackage,
    });
    const adds = await this.claim(
      conversationId,
      device,
      group.devices.filter((d) => d.deviceId !== device.id),
    );
    await this.commit(
      conversationId,
      group.epoch,
      device,
      "restart",
      state,
      context,
      [],
      adds,
      true,
    );
  }

  /** Takes and checks KeyPackages of devices to add; a device whose package does not match is left out. */
  private async claim(
    conversationId: string,
    device: DeviceRecord,
    wanted: GroupDevice[],
  ): Promise<Array<{ claimed: Claimed; keyPackage: mls.KeyPackage }>> {
    if (!wanted.length) return [];
    let claimed: Claimed[];
    try {
      claimed = await this.api.claimKeyPackages(
        conversationId,
        device.id,
        wanted.map((d) => d.deviceId),
      );
    } catch (error) {
      // Claims are limited per hour: the devices are added on a later sync.
      if (reasonOf(error) === "RATE_LIMITED") return [];
      throw error;
    }
    return claimed.flatMap((item) => {
      const target = wanted.find((d) => d.deviceId === item.deviceId);
      const keyPackage = mls.decode(mls.keyPackageDecoder, item.keyPackage);
      if (!target || !keyPackage) return [];
      const identity = identityOf(keyPackage.leafNode.credential);
      if (
        identity?.userId !== target.userId ||
        identity.deviceId !== target.deviceId ||
        !equalBytes(keyPackage.leafNode.signaturePublicKey, target.signatureKey)
      )
        return [];
      return [{ claimed: item, keyPackage }];
    });
  }

  /**
   * Hands a commit to the server. The state it leads to is kept as pending
   * first, so a device that reloads between the server's answer and its own
   * write still recognizes the commit as its own. Returns the new state, or
   * `undefined` when another commit came first.
   */
  private async commit(
    conversationId: string,
    epoch: number,
    device: DeviceRecord,
    kind: Envelope["kind"],
    state: mls.ClientState,
    context: mls.MlsContext,
    removes: number[],
    adds: Array<{ claimed: Claimed; keyPackage: mls.KeyPackage }>,
    fresh: boolean,
  ): Promise<{ state: mls.ClientState; epoch: number; members: string[] } | undefined> {
    const result = await mls.createCommit({
      context,
      state,
      ratchetTreeExtension: true,
      extraProposals: [
        ...removes.map((removed) => ({
          proposalType: mls.defaultProposalTypes.remove,
          remove: { removed },
        })),
        ...adds.map(({ keyPackage }) => ({
          proposalType: mls.defaultProposalTypes.add,
          add: { keyPackage },
        })),
      ],
    });
    const memberIds = leavesOf(result.newState).map((leaf) => leaf.deviceId);
    const envelope = encodeEnvelope({
      kind,
      committer: device.id,
      members: memberIds,
      mls: kind === "restart" ? new Uint8Array() : mls.encode(mls.mlsMessageEncoder, result.commit),
    });
    const welcome = result.welcome ? mls.encode(mls.mlsMessageEncoder, result.welcome) : undefined;
    const welcomes = welcome
      ? adds.map(({ claimed }) => ({
          deviceId: claimed.deviceId,
          keyPackageId: claimed.keyPackageId,
          welcome,
        }))
      : [];
    const pending: PendingRecord = {
      epoch,
      state: encodeState(result.newState),
      members: memberIds,
    };
    await this.store.write([[K.pending(conversationId), pending]]);
    let next: number;
    try {
      next = await this.api.commit(conversationId, device.id, epoch, envelope, welcomes);
    } catch (error) {
      await this.store.write([], [K.pending(conversationId)]);
      if (reasonOf(error) === "STALE_EPOCH") return undefined;
      throw error;
    }
    if (fresh) await this.enter(conversationId, device, result.newState, next);
    return { state: result.newState, epoch: next, members: memberIds };
  }

  /** Adds the server's devices the group lacks and removes those it no longer has. */
  private async reconcile(live: Live, group: ServerGroup): Promise<"done" | "stale"> {
    const leaves = leavesOf(live.state);
    const wanted = new Set(group.devices.map((d) => d.deviceId));
    const inTree = new Set(leaves.map((leaf) => leaf.deviceId));
    const removes = leaves
      .filter((leaf) => leaf.deviceId !== live.device.id && !wanted.has(leaf.deviceId))
      .map((leaf) => leaf.leafIndex);
    const missing = group.devices.filter(
      (d) => d.deviceId !== live.device.id && !inTree.has(d.deviceId),
    );
    const adds = await this.claim(live.conversationId, live.device, missing);
    if (!removes.length && !adds.length) return "done";
    const done = await this.commit(
      live.conversationId,
      live.record.epoch,
      live.device,
      "commit",
      live.state,
      live.context,
      removes,
      adds,
      false,
    );
    if (!done) return "stale";
    live.state = done.state;
    live.record.epoch = done.epoch;
    live.record.members = done.members;
    this.moved(live);
    live.deletes.push(K.pending(live.conversationId));
    await this.flush(live);
    return "done";
  }

  // ───────────── reading ─────────────

  /** Reads every message after the cursor, then the commits that came after them. */
  private async advance(live: Live, group: ServerGroup): Promise<void> {
    const { conversationId } = live;
    if (live.record.cursor === undefined) {
      // Just joined: look back to where the epoch this device joined in began.
      let page = await this.api.listMessages(conversationId, {}, PAGE);
      const cursor = page.newerCursor;
      const pages = [page.messages];
      const reachesBack = (messages: WireMessage[]) => {
        const first = messages.find((m) => m.encrypted);
        return !first?.encrypted || first.encrypted.epoch >= live.record.joined;
      };
      while (page.hasOlder && reachesBack(page.messages)) {
        page = await this.api.listMessages(conversationId, { before: page.olderCursor }, PAGE);
        pages.unshift(page.messages);
      }
      for (const message of pages.flat()) {
        await this.readMessage(live, message);
        if (live.dropped) return this.flush(live);
      }
      live.record.cursor = cursor;
      await this.flush(live);
    }
    for (;;) {
      const page = await this.api.listMessages(conversationId, { after: live.record.cursor }, PAGE);
      for (const message of page.messages) {
        await this.readMessage(live, message);
        if (live.dropped) return this.flush(live);
      }
      live.record.cursor = page.newerCursor;
      await this.flush(live);
      if (!page.hasNewer) break;
    }
    while (live.record.epoch < group.epoch) {
      if ((await this.nextCommit(live)) === "dropped") break;
    }
    await this.flush(live);
  }

  private note(live: Live, id: string, plain: Plain): void {
    // An edit of a message this device does not have: that one was unsent, and the edit says it too.
    const target = editedBy(plain);
    if (target !== undefined && !live.known.has(target)) return;
    live.known.add(id);
    live.puts.push([id, plain]);
  }

  private async readMessage(live: Live, message: WireMessage): Promise<void> {
    if (message.deleted) {
      if (live.known.delete(message.id)) live.removed.push(message.id);
      return;
    }
    const encrypted = message.encrypted;
    if (!encrypted || live.known.has(message.id)) return;
    if (encrypted.epoch < live.record.joined)
      return this.note(live, message.id, { kind: "unreadable", why: "before" });
    if (encrypted.deviceId === live.device.id) {
      // A device cannot read its own messages; it kept what it sent.
      const key = K.outgoing(live.conversationId, message.clientId);
      const payload = await this.store.get<Payload>(key);
      live.deletes.push(key);
      return this.note(
        live,
        message.id,
        payload
          ? { kind: "message", sender: this.options.userId, seq: message.seq, payload }
          : { kind: "unreadable", why: "failed" },
      );
    }
    while (live.record.epoch < encrypted.epoch) {
      if ((await this.nextCommit(live)) === "dropped") return;
    }
    try {
      const framed = mls.decode(mls.mlsMessageDecoder, encrypted.ciphertext);
      if (
        !framed ||
        (framed.wireformat !== mls.wireformats.mls_private_message &&
          framed.wireformat !== mls.wireformats.mls_public_message)
      )
        throw new Error("not an MLS message");
      const result = await mls.processMessage({
        context: live.context,
        state: live.state,
        message: framed,
      });
      if (result.kind !== "applicationMessage") throw new Error("not an application message");
      const node = result.newState.ratchetTree[result.senderLeafIndex * 2];
      const sender =
        node?.nodeType === mls.nodeTypes.leaf ? identityOf(node.leaf.credential) : undefined;
      live.state = result.newState;
      const payload = decodePayload(result.message);
      // The server names the sender too; the two must agree.
      if (!payload || sender?.userId !== message.senderId)
        throw new Error("payload or sender do not match");
      this.note(live, message.id, {
        kind: "message",
        sender: sender.userId,
        seq: message.seq,
        payload,
      });
    } catch {
      this.note(live, message.id, { kind: "unreadable", why: "failed" });
    }
  }

  /** Applies the commit made in the epoch this device is at; the group is past it. */
  private async nextCommit(live: Live): Promise<"applied" | "dropped"> {
    if (!live.commits.length)
      live.commits = await this.api.listCommits(live.conversationId, live.record.epoch);
    const entry = live.commits.shift();
    // Gone: this device was away for longer than the server keeps commits.
    if (!entry || entry.epoch !== live.record.epoch) return this.leave(live);
    const envelope = decodeEnvelope(entry.commit);
    const pending = await this.store.get<PendingRecord>(K.pending(live.conversationId));
    if (envelope && envelope.committer === live.device.id && pending?.epoch === entry.epoch) {
      live.state = decodeState(pending.state);
      live.record.members = pending.members;
      live.deletes.push(K.pending(live.conversationId));
    } else if (!envelope || envelope.kind === "restart" || envelope.committer === live.device.id) {
      return this.leave(live);
    } else {
      try {
        const framed = mls.decode(mls.mlsMessageDecoder, envelope.mls);
        if (
          !framed ||
          (framed.wireformat !== mls.wireformats.mls_private_message &&
            framed.wireformat !== mls.wireformats.mls_public_message)
        )
          return this.leave(live);
        const result = await mls.processMessage({
          context: live.context,
          state: live.state,
          message: framed,
        });
        if (result.kind !== "newState" || result.newState.groupActiveState.kind !== "active")
          return this.leave(live);
        live.state = result.newState;
        live.record.members = envelope.members;
      } catch {
        return this.leave(live);
      }
    }
    live.record.epoch += 1;
    this.moved(live);
    return "applied";
  }

  /** The group went on without this device's state (a restart, it was removed, it was away too long): join again. */
  private leave(live: Live): "dropped" {
    live.dropped = true;
    return "dropped";
  }

  // ───────────── sending ─────────────

  private async sendNow(
    conversationId: string,
    members: Set<string>,
    device: DeviceRecord,
    clientId: string,
    payload: Payload,
  ): Promise<WireMessage> {
    members.add(this.options.userId);
    for (let attempt = 0; ; attempt++) {
      let record = await this.store.get<GroupRecord>(K.group(conversationId));
      if (!record || attempt > 0) {
        await this.syncNow(conversationId, members, device);
        record = await this.store.get<GroupRecord>(K.group(conversationId));
      }
      if (!record) throw new SecretApiError("SECRET_TALK_NOT_READY");
      const context = await this.context(members);
      const created = await mls.createApplicationMessage({
        context,
        state: decodeState(record.state),
        message: encodePayload(payload),
      });
      // The used-up key is written away before the message leaves.
      await this.store.write([
        [K.group(conversationId), { ...record, state: encodeState(created.newState) }],
        [K.outgoing(conversationId, clientId), payload],
      ]);
      let message: WireMessage;
      try {
        message = await this.api.sendEncrypted(
          conversationId,
          clientId,
          device.id,
          record.epoch,
          mls.encode(mls.mlsMessageEncoder, created.message),
          isControl(payload),
        );
      } catch (error) {
        if (reasonOf(error) === "STALE_EPOCH" && attempt < 2) continue;
        throw error;
      }
      const plain: Plain = {
        kind: "message",
        sender: this.options.userId,
        seq: message.seq,
        payload,
      };
      // An edit of a message unsent meanwhile says what that one said: it is not kept.
      const target = editedBy(plain);
      const kept =
        target === undefined ||
        (await this.store.get(K.plain(conversationId, target))) !== undefined;
      await this.store.write(kept ? [[K.plain(conversationId, message.id), plain]] : [], [
        K.outgoing(conversationId, clientId),
      ]);
      if (kept) this.options.onPlain?.(conversationId, [[message.id, plain]], []);
      return message;
    }
  }
}
