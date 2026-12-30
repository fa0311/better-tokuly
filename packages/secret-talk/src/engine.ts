/**
 * The secret-talk client: MLS (RFC 9420, via ts-mls) on top of the server's
 * delivery service (`SecretTalkService`). Loaded only when a secret talk is
 * opened (see `client.ts`).
 *
 * A talk is of two people or of a group of them; the engine knows no other
 * difference between the two than whose devices may be in it. A device is one
 * browser session of an account. It registers a signature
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
 *
 * Whoever is gone reads nothing more: the server takes no message while the
 * group holds a device that does not belong in it, so the device that wants to
 * send takes it out first (`GROUP_CHANGED`; RFC 9420, section 12.4, asks the
 * same for a proposal that waits). Otherwise a change of the group is one
 * device's work, and they take turns at it (`turnOf`).
 *
 * What RFC 9420 leaves to the application, all without the person noticing:
 * a device gives itself new keys every `REFRESH_MS` (section 16.6),
 * KeyPackages have an end and are replaced long before it (sections 7.2 and
 * 16.6), and a leaf counts only for a device the server names, or named, as
 * that person's, with that key (section 5.3.1).
 *
 * What a group is called is in the group too (`name.ts`). Every commit tells the server a digest of
 * the name it leads to, by which the server lets only the owner and admins change it, and no device
 * follows a commit whose digest is not that of the group it gets.
 */
import { base64Decode } from "@bufbuild/protobuf/wire";
import * as mls from "ts-mls";
import {
  type FileDesk,
  followed,
  openFile,
  type StoredBytes,
  storedSize,
  streamOf,
  UnreadableFile,
} from "./files";
import { K } from "./keys";
import { decodeName, encodeName, type KeptName, NAME_EXTENSION, nameKey } from "./name";
import {
  assetsOf,
  bytesIn,
  decodePayload,
  type ExternalPart,
  encodePayload,
  equalBytes,
  isControl,
  type Opening,
  type Payload,
  partOf,
  saidOf,
} from "./payload";
import { readSafetyCode, type SafetyNumber, safetyNumber } from "./safety";
import type { SecretStore } from "./store";
import { waitingEntries } from "./waiting";

const SUITE = "MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519";
/** KeyPackages a device keeps on the server; it tops up below `REFILL_BELOW`. */
const KEY_PACKAGES = 20;
const REFILL_BELOW = 10;
const DAY_MS = 24 * 3600 * 1000;
/**
 * How long others may add a device by a KeyPackage it made. Longer than a session lasts unused (60
 * days by default), so a device that is still signed in can be added however long it was away.
 */
const KEY_PACKAGE_MS = 90 * DAY_MS;
/** How far the clocks of two devices may be apart. */
const CLOCK_SLACK_MS = DAY_MS;
/**
 * How old the keys of a device's own leaf get. Who copied a device's state reads on for at most this
 * long while its person uses it. Weekly commits of a full talk (20 devices) stay far below what the
 * server keeps of them (4 MiB) for as long as an unused session lasts, so they push nobody out.
 */
const REFRESH_MS = 7 * DAY_MS;
/**
 * How long a device whose app knows no names is left alone in a group that has one, before it is asked
 * for again. Claims are limited per hour: asked for with every sync, it would leave none for others.
 */
const NAMELESS_MS = 10 * 60 * 1000;
const PAGE = 100;
/** Devices one request may name, and a group may have. */
const MAX_DEVICES = 500;
/** What each device before this one in the turn is given to change the group. */
const TURN_MS = 1000;
/**
 * How often one operation catches up with the group and tries again. Every try that is refused is one
 * where another device got something done, so it ends; this is for a server that keeps refusing.
 */
const ATTEMPTS = 10;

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

/** Whose a device is, and the key it signs with. */
export interface DeviceKey {
  deviceId: string;
  userId: string;
  signatureKey: Uint8Array;
}

export interface GroupDevice extends DeviceKey {
  /** It has a KeyPackage to be added with. */
  addable: boolean;
}

export interface NewKeyPackage {
  keyPackage: Uint8Array;
  /** The end of its lifetime, in milliseconds. */
  expiresAt: number;
}

export interface ServerGroup {
  epoch: number;
  devices: GroupDevice[];
  open: boolean;
  /** Of the name it was last given; empty when it never was. */
  nameDigest: Uint8Array;
}

/** An encrypted upload on the server. */
export interface FilePlace {
  assetId: string;
  url: string;
  /** Bytes, encrypted. */
  size: number;
}

export interface Claimed {
  deviceId: string;
  keyPackageId: string;
  keyPackage: Uint8Array;
}

/** A commit for the server to put in order. */
export interface NewCommit {
  epoch: number;
  /** Empty when the group starts over. */
  commit: Uint8Array;
  restart: boolean;
  /** The devices the group then has. */
  deviceIds: string[];
  /** For every device it adds; empty when it adds none. */
  welcome: Uint8Array;
  welcomed: Array<{ deviceId: string; keyPackageId: string }>;
  /** Of the name the group then has; empty when it has none. */
  nameDigest: Uint8Array;
}

/** A commit as the server took it. */
export interface TakenCommit {
  epoch: number;
  commit: Uint8Array;
  restart: boolean;
  /** Who made it. */
  deviceId: string;
  deviceIds: string[];
  nameDigest: Uint8Array;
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
  /** The caller's live devices, and the session each goes with. */
  listDevices(): Promise<Array<{ id: string; session: string }>>;
  /**
   * Every KeyPackage id of the device on the server after the upload, the new ones last; with
   * `replace` only those. Expired ones are not on the server.
   */
  uploadKeyPackages(
    deviceId: string,
    keyPackages: NewKeyPackage[],
    replace: boolean,
  ): Promise<string[]>;
  getGroup(conversationId: string): Promise<ServerGroup>;
  /** Those of the named devices that are, or were, a member's. */
  listDeviceKeys(conversationId: string, deviceIds: string[]): Promise<DeviceKey[]>;
  claimKeyPackages(
    conversationId: string,
    deviceId: string,
    deviceIds: string[],
  ): Promise<Claimed[]>;
  /** The epoch it leads to. */
  commit(conversationId: string, deviceId: string, commit: NewCommit): Promise<number>;
  /** The device's state is at `epoch` and stored: it needs no earlier commit. */
  reportEpoch(conversationId: string, deviceId: string, epoch: number): Promise<void>;
  listCommits(conversationId: string, fromEpoch: number): Promise<TakenCommit[]>;
  listWelcomes(deviceId: string): Promise<WelcomeIn[]>;
  deleteWelcome(deviceId: string, conversationId: string): Promise<void>;
  sendEncrypted(
    conversationId: string,
    clientId: string,
    deviceId: string,
    epoch: number,
    ciphertext: Uint8Array,
    control: boolean,
    /** The uploads the payload names. */
    assetIds: string[],
  ): Promise<WireMessage>;
  /** Where the uploads of a message are; those that are gone are not among them. */
  locateFiles(messageId: string): Promise<FilePlace[]>;
  /** The encrypted bytes at an address; an `UnreadableFile` when they are gone. */
  download(url: string): Promise<StoredBytes>;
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

/** The group is another one than this device went by: it catches up and tries again. */
const outOfDate = (error: unknown) =>
  ["STALE_EPOCH", "GROUP_CHANGED"].includes(reasonOf(error) ?? "");

/** The server did not say whose a device is: nothing is known about the leaf, so it is neither taken nor refused. */
class Unanswered extends Error {
  constructor(override readonly cause: unknown) {
    super("the server did not say whose a device is");
    this.name = "Unanswered";
  }
}

/** What an MLS step failed with, when it was not the message's fault: that is tried again. */
function rethrowUnanswered(error: unknown): void {
  if (error instanceof Unanswered) throw error.cause;
}

// ───────────────────────────── what is kept ─────────────────────────────

/** What this device said, until the server has numbered it. */
interface Outgoing {
  payload: Payload;
  opening: Opening;
}

/** A message, or an edit of it, as a report hands it to the server. */
export interface Opened {
  messageId: string;
  said: string;
  /** Empty for a message of version 1: nothing shows that it was sent. */
  salt: Uint8Array;
  /** Of the files it shows (not their previews), those the server can decrypt with their key. */
  files: Array<{ assetId: string; key: Uint8Array }>;
}

/** The most edits a report brings along: the newest, while they fit. */
const REPORTED_EDITS = 20;
/** The most `said` of one report in all, in bytes (`CreateReportRequest.opened`). */
const REPORTED_BYTES = 256 * 1024;

/** What a message said, as this device read it. */
export type Plain =
  | {
      kind: "message";
      sender: string;
      seq: number;
      payload: Payload;
      /** What shows in a report that it was sent; none on a message of version 1. */
      opening?: Opening;
    }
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
  /**
   * By person: when their safety number was last found the same on their phone; `current` until a
   * device of theirs or of one's own joins or leaves. Known to this device only.
   */
  compared?: Record<string, Compared>;
}

export interface Compared {
  at: number;
  current: boolean;
}

/** What comparing another phone's safety code with this one's came to; the same with whom. */
export type SafetyComparison =
  | { same: string }
  /** The two phones do not see the same devices. */
  | "different"
  | "otherTalk"
  /** Made by an app that writes the code in another way. */
  | "version"
  /** Not a safety code. */
  | "unknown"
  /** This device has no number: it is not in the group, or nobody else's is. */
  | "notReady";

export type SyncStatus =
  /** The device is in the group and has read everything. */
  | "ready"
  /** Waiting to be added by another device of the group. */
  | "waiting"
  /** Not accepted yet (or read-only): there is no group to be in. */
  | "pending";

interface DeviceRecord {
  id: string;
  /** The session it goes with; a version up to 0.3.0-rc.11 did not write it down. */
  session?: string;
  signKey: Uint8Array;
  publicKey: Uint8Array;
}

interface KeyPackageRecord {
  pub: Uint8Array;
  priv: Uint8Array;
  /** When it was made. */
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
  /** The epoch the server was last told this device is at. */
  reported?: number;
  /** When the keys of this device's own leaf were made; unset (kept from before this was noted) counts as long ago. */
  leafAt?: number;
}

/** A commit handed to the server, until the talk's list of commits says what became of it. */
interface PendingRecord {
  epoch: number;
  commit: Uint8Array;
  /** Where it leads. */
  state: Uint8Array;
  at: number;
}

interface KnownKey {
  userId: string;
  key: Uint8Array;
}

// ───────────────────────────── helpers ─────────────────────────────

const text = new TextEncoder();
const untext = new TextDecoder();

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function identityOf(credential: mls.Credential): { userId: string; deviceId: string } | undefined {
  if (credential.credentialType !== mls.defaultCredentialTypes.basic || !("identity" in credential))
    return undefined;
  const [userId, deviceId, extra] = untext.decode(credential.identity).split(":");
  if (!userId || !deviceId || extra !== undefined || !UUID.test(deviceId)) return undefined;
  return { userId, deviceId };
}

function equalSets(a: readonly string[], b: readonly string[]): boolean {
  const [x, y] = [new Set(a), new Set(b)];
  return x.size === y.size && [...x].every((item) => y.has(item));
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

/**
 * The safety number of two people in a group, from every leaf of theirs in its own tree, also one
 * whose name could not be read. There is none before both have a device in it: there is nothing to
 * compare yet.
 */
async function safetyOf(
  conversationId: string,
  state: mls.ClientState,
  people: readonly [string, string],
): Promise<SafetyNumber | undefined> {
  const leaves = state.ratchetTree.flatMap((node) =>
    node?.nodeType === mls.nodeTypes.leaf
      ? [{ leaf: node.leaf, userId: identityOf(node.leaf.credential)?.userId }]
      : [],
  );
  if (people.some((person) => !leaves.some(({ userId }) => userId === person))) return undefined;
  return safetyNumber(
    conversationId,
    leaves
      .filter(({ userId }) => userId === undefined || people.includes(userId))
      .map(({ leaf }) => ({
        identity: mls.encode(mls.credentialEncoder, leaf.credential),
        signatureKey: leaf.signaturePublicKey,
      })),
  );
}

/** What was kept when a talk was of two people only: one comparison, with the other of them. */
type OldTalkDevices = Omit<TalkDevices, "compared"> & { compared?: Compared };

function devicesFrom(
  kept: TalkDevices | OldTalkDevices | undefined,
  me: string,
): TalkDevices | undefined {
  const compared = kept?.compared;
  if (!kept || !compared || typeof compared.at !== "number") return kept as TalkDevices | undefined;
  const other = [...kept.now, ...kept.changes].find((device) => device.userId !== me)?.userId;
  return {
    now: kept.now,
    changes: kept.changes,
    ...(other && { compared: { [other]: compared as Compared } }),
  };
}

/** The extension with the group's name; `undefined` when it has none. */
const nameData = (state: mls.ClientState): Uint8Array | undefined =>
  state.groupContext.extensions.find(
    (extension): extension is mls.CustomExtension => extension.extensionType === NAME_EXTENSION,
  )?.extensionData;

const nameExtension = (data: Uint8Array) =>
  mls.makeCustomExtension({ extensionType: NAME_EXTENSION, extensionData: data });

/** Whether a device can be in a group that has a name: RFC 9420 (section 13) lets no other one in. */
const takesNames = ({ capabilities }: Pick<mls.LeafNode, "capabilities">) =>
  capabilities.extensions.includes(NAME_EXTENSION);

const everyoneTakesNames = (state: mls.ClientState) =>
  state.ratchetTree.every((node) => node?.nodeType !== mls.nodeTypes.leaf || takesNames(node.leaf));

/** What this app's leaves say they can do. */
function ownCapabilities(): mls.Capabilities {
  const capabilities = mls.defaultCapabilities();
  return { ...capabilities, extensions: [...capabilities.extensions, NAME_EXTENSION] };
}

/** The message an entry is an edit of. */
const editedBy = (plain: Plain): string | undefined =>
  plain.kind === "message" && plain.payload.t === "edit" ? plain.payload.target : undefined;

/**
 * The devices of the group once it is at `state`; the browser's own coming in is no news to its person.
 * A comparison of safety numbers was about the devices two people had: another set of either's ends
 * it, for good.
 */
function devicesAfter(
  before: TalkDevices | undefined,
  state: mls.ClientState,
  epoch: number,
  { me, own }: { me: string; own: string },
  at: number,
): TalkDevices {
  const now = leavesOf(state).map(({ deviceId, userId }) => ({ deviceId, userId }));
  if (!before) return { now, changes: [] };
  const has = (list: TalkDevice[], id: string) => list.some((device) => device.deviceId === id);
  const fresh = now.filter((d) => !has(before.now, d.deviceId));
  const joined = fresh.filter((d) => d.deviceId !== own);
  const left = before.now.filter((d) => !has(now, d.deviceId));
  if (!fresh.length && !left.length) return { ...before, now };
  const said = (change: DeviceChange["change"]) => (device: TalkDevice) => ({
    ...device,
    epoch,
    change,
    at,
  });
  const changed = new Set([...fresh, ...left].map((device) => device.userId));
  const compared =
    before.compared &&
    Object.fromEntries(
      Object.entries(before.compared).map(([person, mark]) => [
        person,
        changed.has(me) || changed.has(person) ? { ...mark, current: false } : mark,
      ]),
    );
  return {
    now,
    changes: [...before.changes, ...left.map(said("left")), ...joined.map(said("joined"))],
    ...(compared && { compared }),
  };
}

const encodeState = (state: mls.ClientState) => mls.encode(mls.clientStateEncoder, state);

function decodeState(bytes: Uint8Array): mls.ClientState {
  const state = mls.decode(mls.clientStateDecoder, bytes);
  if (!state) throw new Error("unreadable group state");
  return state;
}

/**
 * RFC 9420, section 7.3, on a leaf's lifetime: who adds a device MUST check that now is within it
 * (`addingConfig`, and `createCommit` by itself). In what others send (a commit, the tree of a group
 * being joined) the check is not mandatory, "because the LeafNode might have expired in the time
 * between when the message was sent and when it was received": a device that was away would refuse
 * commits that were fine when they were made and fall out of the talk, so there only the longest
 * lifetime there may be (section 7.2; the library's four months) is checked.
 */
const clientConfig: mls.ClientConfig = {
  keyRetentionConfig: { ...mls.defaultKeyRetentionConfig, retainKeysForEpochs: 8 },
  lifetimeConfig: mls.defaultLifetimeConfig,
  keyPackageEqualityConfig: mls.defaultKeyPackageEqualityConfig,
  paddingConfig: mls.defaultPaddingConfig,
};

const addingConfig: mls.ClientConfig = {
  ...clientConfig,
  lifetimeConfig: { ...mls.defaultLifetimeConfig, validateLifetimeOnReceive: true },
};

/** From when until when a KeyPackage may be used, in milliseconds. */
function lifetimeOf(pub: Uint8Array): { from: number; until: number } {
  const lifetime = mls.decode(mls.keyPackageDecoder, pub)?.leafNode.lifetime;
  if (!lifetime) throw new Error("unreadable KeyPackage");
  return { from: Number(lifetime.notBefore) * 1000, until: Number(lifetime.notAfter) * 1000 };
}

type Lock = <T>(work: () => Promise<T>) => Promise<T>;

export interface EngineOptions {
  api: SecretApi;
  store: SecretStore;
  desk: Pick<FileDesk, "sha256">;
  /** The signed-in account. */
  userId: string;
  /** The session its calls are made in: a device goes with its session, so another one is another device. */
  sessionId: string;
  /** Runs work alone across this account's tabs (Web Locks in the browser). */
  lock?: Lock;
  now?: () => number;
  /** Told whenever what a talk's messages say changed. */
  onPlain?: (conversationId: string, puts: Array<[string, Plain]>, removed: string[]) => void;
  /** Told whenever a group is called something else; `undefined` when this device knows no name of it. */
  onName?: (conversationId: string, name: string | undefined) => void;
  /** Told whenever the devices of a talk changed. */
  onDevices?: (conversationId: string, devices: TalkDevices) => void;
  /** It is another device's turn to change the talk's group: `sync` again in so many milliseconds. */
  onTurn?: (conversationId: string, inMs: number) => void;
}

/** The two people of a talk of two; `undefined` in a group, whose members come and go. */
export type People = readonly string[] | undefined;

/**
 * Whether a device changes the group at once where it has to be changed, or after those before it in
 * the turn. Every device hears of a change at the same moment; who made it, or needs it done, acts.
 */
export type When = "now" | "inTurn";

/** A device to add: the KeyPackage claimed for it, checked. */
interface Add {
  claimed: Claimed;
  proposal: mls.Proposal;
}

/** One group being read or changed, written back with `flush`. */
interface Live {
  conversationId: string;
  record: GroupRecord;
  state: mls.ClientState;
  context: mls.MlsContext;
  device: DeviceRecord;
  devices: TalkDevices;
  name: KeptName | undefined;
  /** `name` is not written yet. */
  renamed: boolean;
  known: Set<string>;
  commits: TakenCommit[];
  puts: Array<[string, Plain]>;
  removed: string[];
  deletes: string[];
  dropped: boolean;
}

export class SecretEngine {
  private chain: Promise<unknown> = Promise.resolve();
  /** Messages whose files are being looked up. */
  private readonly locating = new Map<string, Promise<FilePlace[]>>();
  /** Devices whose KeyPackage was from an app that knows no names, and when it was. */
  private readonly nameless = new Map<string, number>();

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
   * whatever becomes of the rest. Where the caller is in the talk no more, its keys go.
   */
  sync(conversationId: string, people: People, when: When = "now"): Promise<SyncStatus> {
    return this.run(async () => {
      try {
        await this.dropUnsent(conversationId);
        return await this.withDevice(async (device) => {
          const status = await this.syncNow(conversationId, people, device, when);
          await this.report(conversationId, device);
          return status;
        });
      } catch (error) {
        if (reasonOf(error) === "CONVERSATION_NOT_FOUND") await this.dropKeys(conversationId);
        throw error;
      }
    });
  }

  /** The person left the talk or was removed: its keys go; what this device read stays theirs. */
  left(conversationId: string): Promise<void> {
    return this.run(() => this.dropKeys(conversationId));
  }

  /**
   * Encrypts and sends one payload; returns the stored message. `files` are the uploads it names, as
   * they were encrypted: they stay on this device with the message.
   */
  send(
    conversationId: string,
    people: People,
    clientId: string,
    payload: Payload,
    files: Array<[assetId: string, sealed: StoredBytes]> = [],
  ): Promise<WireMessage> {
    return this.run(() =>
      this.withDevice((device) =>
        this.sendNow(conversationId, people, device, clientId, payload, files),
      ),
    );
  }

  /**
   * A file of a message this device read, as it is opened: from what it keeps, or downloaded, and kept
   * once all of it was found right. An `UnreadableFile`, here or from the stream, when there is none to
   * show; any other failure may pass.
   */
  async file(
    conversationId: string,
    messageId: string,
    assetId: string,
  ): Promise<{ content: ReadableStream<Uint8Array>; part: ExternalPart }> {
    const plain = await this.store.get<Plain>(K.plain(conversationId, messageId));
    const part = plain?.kind === "message" ? partOf(plain.payload, assetId) : undefined;
    if (!part) throw new UnreadableFile("gone");
    const key = K.file(conversationId, messageId, assetId);
    const kept = await this.store.get<StoredBytes | Uint8Array>(key);
    if (kept instanceof Uint8Array) return { content: streamOf(kept), part };
    if (kept) return { content: openFile(part, kept, this.options.desk), part };
    const place = (await this.locate(messageId)).find((found) => found.assetId === assetId);
    if (!place) throw new UnreadableFile("gone");
    if (place.size !== storedSize(part)) throw new UnreadableFile("damaged");
    const sealed = await this.api.download(place.url);
    const keep = () =>
      this.run(async () => {
        // Unsent meanwhile: nothing of it stays, or is shown.
        if (!(await this.store.get(K.plain(conversationId, messageId))))
          throw new UnreadableFile("gone");
        // A device without room for it shows it all the same, and downloads it again another time.
        await this.store.write([[key, sealed]]).catch(() => {});
      });
    const content = openFile(part, sealed, this.options.desk);
    return { content: followed(content, keep, () => sealed.discard?.()), part };
  }

  /** Asks once for all files of a message that are wanted at the same time. */
  private locate(messageId: string): Promise<FilePlace[]> {
    const asked = this.locating.get(messageId);
    if (asked) return asked;
    const places = this.api
      .locateFiles(messageId)
      .catch((error) => {
        throw reasonOf(error) === "MESSAGE_NOT_FOUND" ? new UnreadableFile("gone") : error;
      })
      .finally(() => this.locating.delete(messageId));
    this.locating.set(messageId, places);
    return places;
  }

  /** What this device read of a talk, by message id. */
  async read(conversationId: string): Promise<Map<string, Plain>> {
    const prefix = K.plain(conversationId);
    const entries = await this.store.list<Plain>(prefix);
    return new Map(entries.map(([key, plain]) => [key.slice(prefix.length), plain]));
  }

  /**
   * What a message says and what its edits say, for a report of it: nobody but the talk's devices can
   * read them. Empty when this device cannot either.
   */
  async opened(conversationId: string, messageId: string): Promise<Opened[]> {
    const read = await this.read(conversationId);
    const message = read.get(messageId);
    if (message?.kind !== "message") return [];
    const edits = [...read]
      .flatMap(([id, plain]) =>
        plain.kind === "message" && plain.sender === message.sender && editedBy(plain) === messageId
          ? [[id, plain] as const]
          : [],
      )
      .sort(([, a], [, b]) => a.seq - b.seq)
      .slice(-REPORTED_EDITS);
    const all = [[messageId, message] as const, ...edits].map(
      ([id, { payload, opening }]): Opened => ({
        messageId: id,
        said: opening?.said ?? saidOf(payload),
        salt: opening ? base64Decode(opening.salt) : new Uint8Array(),
        files:
          opening && payload.t === "media"
            ? payload.items.map(({ file }) => ({ assetId: file.url, key: base64Decode(file.key) }))
            : [],
      }),
    );
    // The message itself, then the newest edits: what it says at the end.
    const [first, ...changes] = all;
    let room = REPORTED_BYTES - (first ? bytesIn(first.said) : 0);
    const fitting = changes.reverse().filter(({ said }) => {
      room -= bytesIn(said);
      return room >= 0;
    });
    return first ? [first, ...fitting.reverse()] : [];
  }

  /** Which devices read a talk, as this device last saw it; `undefined` before it was in the group. */
  async devices(conversationId: string): Promise<TalkDevices | undefined> {
    const kept = await this.store.get<TalkDevices | OldTalkDevices>(K.devices(conversationId));
    return devicesFrom(kept, this.options.userId);
  }

  /**
   * The safety number this person has with another of the talk, from this device's own state of the
   * group; `undefined` while there is none.
   */
  async safety(conversationId: string, person: string): Promise<SafetyNumber | undefined> {
    const record = await this.store.get<GroupRecord>(K.group(conversationId));
    return (
      record && safetyOf(conversationId, decodeState(record.state), [this.options.userId, person])
    );
  }

  /**
   * Compares the code of another member's phone with this device's state as it is now, and notes
   * with whom it is the same. Anything else changes nothing.
   */
  compare(conversationId: string, scanned: string): Promise<SafetyComparison> {
    return this.run(async () => {
      const theirs = readSafetyCode(scanned);
      if (theirs.kind !== "code") return theirs.kind;
      const devices = await this.devices(conversationId);
      const others = new Set(devices?.now.map((device) => device.userId));
      others.delete(this.options.userId);
      let compared = false;
      for (const person of others) {
        const safety = await this.safety(conversationId, person);
        const mine = safety && readSafetyCode(safety.code);
        if (!devices || mine?.kind !== "code") continue;
        if (theirs.talk !== mine.talk) return "otherTalk";
        compared = true;
        if (theirs.digits !== mine.digits) continue;
        const marked: TalkDevices = {
          ...devices,
          compared: { ...devices.compared, [person]: { at: this.now(), current: true } },
        };
        await this.store.write([[K.devices(conversationId), marked]]);
        this.options.onDevices?.(conversationId, marked);
        return { same: person };
      }
      return compared ? "different" : "notReady";
    });
  }

  /**
   * Gives a group a name, or another one. The server lets the owner and admins. A device whose app
   * knows no names can be in no group that has one, so while one is there this is refused.
   */
  rename(conversationId: string, name: string): Promise<void> {
    return this.run(() =>
      this.withDevice((device) => this.renameNow(conversationId, device, name)),
    );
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

  /** The entries of what a message said, its files included. */
  private async entriesOf(conversationId: string, messageIds: string[]): Promise<string[]> {
    const files = await Promise.all(
      messageIds.map((id) => this.store.keys(K.file(conversationId, id))),
    );
    return [...messageIds.map((id) => K.plain(conversationId, id)), ...files.flat()];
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
    await this.store.write(puts, await this.entriesOf(conversationId, removed));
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
    const session = this.options.sessionId;
    const held = await this.heldDevice();
    if (held?.session === session) return held;
    // Its session is over: the store is of that one, and nothing of it is this one's.
    if (held) await this.store.write([], await this.store.keys(""));
    const keys = await mls.generateSignatureKeyPair(this.cs);
    const id = await this.api.registerDevice(keys.publicKey);
    const device = { id, session, signKey: keys.signKey, publicKey: keys.publicKey };
    await this.store.write([[K.device, device]]);
    await this.refill(device);
    return device;
  }

  /** The device in the store. One without its session is looked up on the server, once. */
  private async heldDevice(): Promise<DeviceRecord | undefined> {
    const held = await this.store.get<DeviceRecord>(K.device);
    if (!held || held.session) return held;
    const live = (await this.api.listDevices()).find(({ id }) => id === held.id);
    if (!live) return held;
    const device = { ...held, session: live.session };
    await this.store.write([[K.device, device]]);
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
      if ((await this.api.listDevices()).some(({ id }) => id === device.id)) throw error;
      await this.forgetDevice();
      return work(await this.device());
    }
  }

  private async forgetDevice(): Promise<void> {
    const keys = await Promise.all(
      ["kp/", "group/", "pending/", "out/"].map((prefix) => this.store.keys(prefix)),
    );
    await this.store.write([], [K.device, ...keys.flat()]);
  }

  private async dropKeys(conversationId: string): Promise<void> {
    const unsaid = [
      ...(await this.store.keys(K.outgoing(conversationId, ""))),
      ...(await waitingEntries(this.store, conversationId)),
    ];
    await this.store.write(
      [],
      [K.group(conversationId), K.pending(conversationId), nameKey(conversationId), ...unsaid],
    );
    this.options.onName?.(conversationId, undefined);
  }

  private makeKeyPackage(device: DeviceRecord) {
    const seconds = (ms: number) => BigInt(Math.floor(ms / 1000));
    return mls.generateKeyPackageWithKey({
      credential: this.credential(device),
      capabilities: ownCapabilities(),
      cipherSuite: this.cs,
      signatureKeyPair: { signKey: device.signKey, publicKey: device.publicKey },
      lifetime: {
        notBefore: seconds(this.now() - CLOCK_SLACK_MS),
        notAfter: seconds(this.now() + KEY_PACKAGE_MS),
      },
    });
  }

  /**
   * Whether a KeyPackage on the server is to be replaced: a third of its lifetime is over (a month),
   * so it neither runs out while the device is away nor adds it by an old key (RFC 9420, section
   * 16.6), its private part is not here and it would only add the device in vain, or it is from
   * before this app knew names, and would keep the device out of a group that has one.
   */
  private wornOut(record: KeyPackageRecord | undefined): boolean {
    const leaf = record && mls.decode(mls.keyPackageDecoder, record.pub)?.leafNode;
    if (!record || !leaf || !takesNames(leaf)) return true;
    const { from, until } = lifetimeOf(record.pub);
    return this.now() < from || this.now() - from > (until - from) / 3;
  }

  /** Keeps the device's KeyPackages on the server enough and young; all are replaced at once, the last-resort one too. */
  private async refill(device: DeviceRecord): Promise<void> {
    let onServer = await this.api.uploadKeyPackages(device.id, [], false);
    const held = new Map(await this.store.list<KeyPackageRecord>("kp/"));
    const replace = onServer.some((id) => this.wornOut(held.get(K.keyPackage(id))));
    const puts: Array<[string, KeyPackageRecord]> = [];
    if (replace || onServer.length < REFILL_BELOW) {
      const made = await Promise.all(
        Array.from({ length: KEY_PACKAGES - (replace ? 0 : onServer.length) }, () =>
          this.makeKeyPackage(device),
        ),
      );
      const pubs = made.map((pair) => mls.encode(mls.keyPackageEncoder, pair.publicPackage));
      onServer = await this.api.uploadKeyPackages(
        device.id,
        pubs.map((pub) => ({ keyPackage: pub, expiresAt: lifetimeOf(pub).until })),
        replace,
      );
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
    if (puts.length) await this.store.write(puts);
    // The private part of a KeyPackage that is off the server is kept while someone who claimed it
    // may still make a welcome with it, and while one waits.
    const listed = new Set(onServer);
    const over = [...held]
      .filter(
        ([key, record]) =>
          !listed.has(key.slice(3)) && lifetimeOf(record.pub).until + CLOCK_SLACK_MS < this.now(),
      )
      .map(([key]) => key);
    if (!over.length) return;
    const waiting = new Set(
      (await this.api.listWelcomes(device.id)).map((welcome) => K.keyPackage(welcome.keyPackageId)),
    );
    await this.store.write(
      [],
      over.filter((key) => !waiting.has(key)),
    );
  }

  // ───────────── MLS context ─────────────

  /**
   * The group as the server lists it, each device with the key and the person first learnt for
   * it. A device keeps its key for life (a browser that makes a new one registers a new device), so
   * another key under a known id is refused: nothing signed with it is ever added.
   */
  private async group(conversationId: string): Promise<ServerGroup> {
    const group = await this.api.getGroup(conversationId);
    const known = await this.learn(group.devices);
    return {
      ...group,
      devices: group.devices.map((device) => {
        const first = known.get(device.deviceId);
        return first ? { ...device, userId: first.userId, signatureKey: first.key } : device;
      }),
    };
  }

  /** Keeps what the server says about devices, unless it said something before; what holds for each. */
  private async learn(devices: DeviceKey[]): Promise<Map<string, KnownKey>> {
    const known = new Map<string, KnownKey>();
    const fresh: Array<[string, KnownKey]> = [];
    for (const { deviceId, userId, signatureKey } of devices) {
      const first = await this.store.get<KnownKey>(K.key(deviceId));
      const key = first ?? { userId, key: signatureKey };
      if (!first) fresh.push([K.key(deviceId), key]);
      known.set(deviceId, key);
    }
    if (fresh.length) await this.store.write(fresh);
    return known;
  }

  /** Whose these devices are; the server is asked about those this device never heard of, which may be gone by now. */
  private async keysOf(
    conversationId: string,
    deviceIds: string[],
  ): Promise<Map<string, KnownKey>> {
    const known = new Map<string, KnownKey>();
    for (const id of deviceIds) {
      const key = await this.store.get<KnownKey>(K.key(id));
      if (key) known.set(id, key);
    }
    const unheard = [...new Set(deviceIds)].filter((id) => !known.has(id));
    if (!unheard.length) return known;
    let listed: DeviceKey[];
    try {
      listed = await this.api.listDeviceKeys(conversationId, unheard);
    } catch (error) {
      throw new Unanswered(error);
    }
    return new Map([...known, ...(await this.learn(listed))]);
  }

  /**
   * The authentication service of RFC 9420, section 5.3.1, which the library asks about every leaf
   * that comes in: a KeyPackage to add, a commit's adds and its committer's new leaf, the whole tree
   * when joining. A credential holds when it names a member and a device of theirs, present or gone,
   * and the leaf has the signature key the server named for that device first. One device has one
   * key, so no leaf can turn into another device's either. Who the members are is the server's
   * answer in a group; the two of a talk of two never change, so nobody else is taken there.
   */
  private context(conversationId: string, people: People): mls.MlsContext {
    const authService: mls.AuthenticationService = {
      batchSize: MAX_DEVICES,
      validateCredentialBatch: async (batches) => {
        for (const batch of batches) {
          const leaves = batch.map((item) => ({ item, identity: identityOf(item.credential) }));
          const keys = await this.keysOf(
            conversationId,
            leaves.flatMap(({ identity }) => (identity ? [identity.deviceId] : [])),
          );
          for (const { item, identity } of leaves) {
            if (
              !identity ||
              (people && ![...people, this.options.userId].includes(identity.userId))
            )
              return { kind: "error", error: "credential of someone outside the talk" };
            const known = keys.get(identity.deviceId);
            if (known?.userId !== identity.userId)
              return { kind: "error", error: "this person never had the device" };
            if (!equalBytes(known.key, item.signaturePublicKey))
              return { kind: "error", error: "signature key does not match the device" };
          }
        }
        return { kind: "ok" };
      },
    };
    return { cipherSuite: this.cs, authService, clientConfig };
  }

  // ───────────── sync ─────────────

  private async syncNow(
    conversationId: string,
    people: People,
    device: DeviceRecord,
    when: When,
  ): Promise<SyncStatus> {
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      try {
        const status = await this.catchUp(conversationId, people, device, when);
        if (status) return status;
      } catch (error) {
        if (!outOfDate(error)) throw error;
      }
    }
    return (await this.store.get(K.group(conversationId))) ? "ready" : "waiting";
  }

  /** One step towards the group as it is on the server; `undefined` while there is more to do. */
  private async catchUp(
    conversationId: string,
    people: People,
    device: DeviceRecord,
    when: When,
  ): Promise<SyncStatus | undefined> {
    const group = await this.group(conversationId);
    const record = await this.store.get<GroupRecord>(K.group(conversationId));
    if (!record) {
      if (await this.join(conversationId, people, device)) return undefined;
      if (!group.open) return "pending";
      if (!(await this.shouldRestart(conversationId, group, device))) return "waiting";
      await this.restart(conversationId, people, group, device);
      return undefined;
    }
    const live = await this.open(conversationId, people, record, device);
    await this.advance(live, group);
    if (live.dropped || live.record.epoch !== group.epoch) return undefined;
    if (group.open) await this.reconcile(live, group, when);
    return "ready";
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
    people: People,
    record: GroupRecord,
    device: DeviceRecord,
  ): Promise<Live> {
    const prefix = K.plain(conversationId);
    const known = new Set((await this.store.keys(prefix)).map((key) => key.slice(prefix.length)));
    const state = decodeState(record.state);
    const devices =
      (await this.devices(conversationId)) ??
      devicesAfter(undefined, state, record.epoch, this.self(device), this.now());
    return {
      conversationId,
      record,
      state,
      devices,
      name: await this.store.get<KeptName>(nameKey(conversationId)),
      renamed: false,
      context: this.context(conversationId, people),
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
    const deletes = [...live.deletes, ...(await this.entriesOf(live.conversationId, live.removed))];
    if (live.dropped) deletes.push(K.group(live.conversationId));
    else
      puts.push([K.group(live.conversationId), { ...live.record, state: encodeState(live.state) }]);
    puts.push([K.devices(live.conversationId), live.devices]);
    const name = live.renamed ? live.name : undefined;
    if (name) puts.push([nameKey(live.conversationId), name]);
    await this.store.write(puts, deletes);
    if (name) this.options.onName?.(live.conversationId, decodeName(name.data));
    live.renamed = false;
    this.options.onDevices?.(live.conversationId, live.devices);
    if (live.puts.length || live.removed.length)
      this.options.onPlain?.(live.conversationId, live.puts, live.removed);
    live.puts = [];
    live.removed = [];
    live.deletes = [];
  }

  /** The name the group has, unless it is the one this device keeps. */
  private newName(state: mls.ClientState, kept: KeptName | undefined): KeptName | undefined {
    const data = nameData(state);
    return data && !(kept && equalBytes(kept.data, data)) ? { data } : undefined;
  }

  /** What the server is told of a name; empty for none. */
  private async digestOf(name: Uint8Array | undefined): Promise<Uint8Array> {
    return name ? this.cs.hash.digest(name) : new Uint8Array();
  }

  /**
   * Whether the group a commit led to has the devices and the name it told the server. The server lets
   * messages through by the devices: a group that is another one may still hold a device everybody
   * takes for gone. By the name it knows whether who made the commit may give it one.
   */
  private async holdsWhatWasSaid(state: mls.ClientState, commit: TakenCommit): Promise<boolean> {
    return (
      equalSets(
        leavesOf(state).map((leaf) => leaf.deviceId),
        commit.deviceIds,
      ) && equalBytes(await this.digestOf(nameData(state)), commit.nameDigest)
    );
  }

  /** The name this device keeps, where it is the one the group was last given. */
  private async currentName(
    kept: KeptName | undefined,
    group: ServerGroup,
  ): Promise<Uint8Array | undefined> {
    if (!kept || !group.nameDigest.length) return undefined;
    return equalBytes(await this.digestOf(kept.data), group.nameDigest) ? kept.data : undefined;
  }

  private self(device: DeviceRecord) {
    return { me: this.options.userId, own: device.id };
  }

  /** The group entered anew (joined or started over): its state and its devices, as one write. */
  private async enter(
    conversationId: string,
    device: DeviceRecord,
    state: mls.ClientState,
    epoch: number,
    leafAt: number,
    deletes: string[] = [],
  ): Promise<void> {
    const devices = devicesAfter(
      await this.devices(conversationId),
      state,
      epoch,
      this.self(device),
      this.now(),
    );
    const record: GroupRecord = {
      state: encodeState(state),
      epoch,
      joined: epoch,
      leafAt,
    };
    const name = this.newName(state, await this.store.get<KeptName>(nameKey(conversationId)));
    await this.store.write(
      [
        [K.group(conversationId), record],
        [K.devices(conversationId), devices],
        ...(name ? [[nameKey(conversationId), name] as [string, unknown]] : []),
      ],
      [K.pending(conversationId), ...deletes],
    );
    if (name) this.options.onName?.(conversationId, decodeName(name.data));
    this.options.onDevices?.(conversationId, devices);
  }

  /** The live group is at a new state and epoch: notes which devices that added or removed, and its name. */
  private moved(live: Live): void {
    const name = this.newName(live.state, live.name);
    if (name) {
      live.name = name;
      live.renamed = true;
    }
    live.devices = devicesAfter(
      live.devices,
      live.state,
      live.record.epoch,
      this.self(live.device),
      this.now(),
    );
  }

  private async join(
    conversationId: string,
    people: People,
    device: DeviceRecord,
  ): Promise<boolean> {
    const waiting = await this.api.listWelcomes(device.id);
    const welcomes = waiting.filter((welcome) => welcome.conversationId === conversationId);
    let joined = false;
    for (const welcome of welcomes) {
      const keyPackage = await this.store.get<KeyPackageRecord>(K.keyPackage(welcome.keyPackageId));
      let state: mls.ClientState | undefined;
      if (keyPackage && !joined) {
        // The commit that added this device.
        const [added] = await this.api.listCommits(conversationId, welcome.epoch - 1);
        try {
          const message = mls.decode(mls.mlsMessageDecoder, welcome.welcome);
          const pub = mls.decode(mls.keyPackageDecoder, keyPackage.pub);
          const priv = mls.decode(mls.privateKeyPackageDecoder, keyPackage.priv);
          if (message?.wireformat === mls.wireformats.mls_welcome && pub && priv)
            state = await mls.joinGroup({
              context: this.context(conversationId, people),
              welcome: message.welcome,
              keyPackage: pub,
              privateKeys: priv,
            });
        } catch (error) {
          rethrowUnanswered(error);
          state = undefined;
        }
        if (
          state &&
          (added?.epoch !== welcome.epoch - 1 || !(await this.holdsWhatWasSaid(state, added)))
        )
          state = undefined;
      }
      if (state && keyPackage) {
        const id = welcome.keyPackageId;
        const lastResort = (await this.api.uploadKeyPackages(device.id, [], false)).includes(id);
        const usedElsewhere = waiting.some((w) => w !== welcome && w.keyPackageId === id);
        await this.enter(
          conversationId,
          device,
          state,
          welcome.epoch,
          // The key of a last-resort package is not only this group's: the leaf gets one of its own now.
          lastResort ? 0 : keyPackage.at,
          // A KeyPackage is used once (RFC 9420, section 16.8).
          lastResort || usedElsewhere ? [] : [K.keyPackage(id)],
        );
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
    if (last?.epoch !== group.epoch - 1 || last.deviceIds.includes(device.id)) return true;
    const live = new Set(group.devices.map((d) => d.deviceId));
    return !last.deviceIds.some((id) => live.has(id));
  }

  private async restart(
    conversationId: string,
    people: People,
    group: ServerGroup,
    device: DeviceRecord,
  ): Promise<void> {
    const context = this.context(conversationId, people);
    const own = await this.makeKeyPackage(device);
    // It keeps its name, when this device knows it; else one that does puts it back.
    const name = await this.currentName(
      await this.store.get<KeptName>(nameKey(conversationId)),
      group,
    );
    const state = await mls.createGroup({
      context,
      extensions: name && [nameExtension(name)],
      groupId: crypto.getRandomValues(new Uint8Array(16)),
      keyPackage: own.publicPackage,
      privateKeyPackage: own.privatePackage,
    });
    const adds = await this.claim(
      conversationId,
      device,
      group.devices.filter((d) => d.deviceId !== device.id),
      state,
      context,
      name !== undefined,
    );
    const done = await this.commit(conversationId, group.epoch, device, state, context, {
      restart: true,
      adds,
    });
    await this.enter(conversationId, device, done.state, done.epoch, done.leafAt);
  }

  /**
   * Takes and checks KeyPackages of devices to add, as many as a group may have. A device whose package is not its own, has
   * expired or is otherwise not valid (RFC 9420, section 10.1) is left out, and so is one that knows
   * no names where the group has one or is about to (`named`): it comes in once its app is a newer one.
   */
  private async claim(
    conversationId: string,
    device: DeviceRecord,
    devices: GroupDevice[],
    state: mls.ClientState,
    context: mls.MlsContext,
    named: boolean,
  ): Promise<Add[]> {
    const leftAlone = ({ deviceId }: GroupDevice) =>
      named && this.now() - (this.nameless.get(deviceId) ?? Number.NEGATIVE_INFINITY) < NAMELESS_MS;
    const wanted = devices.filter((d) => d.addable && !leftAlone(d)).slice(0, MAX_DEVICES - 1);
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
    const adds: Add[] = [];
    for (const item of claimed) {
      const keyPackage = mls.decode(mls.keyPackageDecoder, item.keyPackage);
      if (!keyPackage || !wanted.some((d) => d.deviceId === item.deviceId)) continue;
      if (identityOf(keyPackage.leafNode.credential)?.deviceId !== item.deviceId) continue;
      if (named && !takesNames(keyPackage.leafNode)) {
        this.nameless.set(item.deviceId, this.now());
        continue;
      }
      try {
        const proposal = await mls.processKeyPackage({
          context: { ...context, clientConfig: addingConfig },
          state,
          keyPackage,
        });
        adds.push({ claimed: item, proposal });
      } catch (error) {
        rethrowUnanswered(error);
      }
    }
    return adds;
  }

  /**
   * Hands a commit to the server. The state it leads to is kept as pending
   * first, so a device that reloads before its own write, or never gets the
   * server's answer, still recognizes the commit as its own when it reads it
   * (`nextCommit`). Rejects when another commit came first, or the group is to
   * have other devices by now (`outOfDate`).
   *
   * Every commit carries a path, also one that only adds: this device's leaf
   * and the nodes above it get new keys, which heals the talk at once if the
   * old ones were known to someone (RFC 9420, sections 12.4 and 16.6).
   */
  private async commit(
    conversationId: string,
    epoch: number,
    device: DeviceRecord,
    state: mls.ClientState,
    context: mls.MlsContext,
    change: { restart?: boolean; removes?: number[]; adds?: Add[]; name?: Uint8Array },
  ): Promise<{ state: mls.ClientState; epoch: number; leafAt: number }> {
    const { restart = false, removes = [], adds = [], name } = change;
    const result = await mls.createCommit({
      context,
      state,
      ratchetTreeExtension: true,
      // Asks for a path where the proposals alone need none.
      leafNodePatch: takesNames(mls.getOwnLeafNode(state))
        ? {}
        : { capabilities: ownCapabilities() },
      extraProposals: [
        ...removes.map((removed) => ({
          proposalType: mls.defaultProposalTypes.remove,
          remove: { removed },
        })),
        ...adds.map(({ proposal }) => proposal),
        ...(name
          ? [
              {
                proposalType: mls.defaultProposalTypes.group_context_extensions,
                groupContextExtensions: {
                  extensions: [
                    ...state.groupContext.extensions.filter(
                      (extension) => extension.extensionType !== NAME_EXTENSION,
                    ),
                    nameExtension(name),
                  ],
                },
              },
            ]
          : []),
      ],
    });
    const deviceIds = leavesOf(result.newState).map((leaf) => leaf.deviceId);
    const commit = restart ? new Uint8Array() : mls.encode(mls.mlsMessageEncoder, result.commit);
    const pending: PendingRecord = {
      epoch,
      commit,
      state: encodeState(result.newState),
      at: this.now(),
    };
    await this.store.write([[K.pending(conversationId), pending]]);
    const next = await this.api.commit(conversationId, device.id, {
      epoch,
      commit,
      restart,
      deviceIds,
      welcome: result.welcome
        ? mls.encode(mls.mlsMessageEncoder, result.welcome)
        : new Uint8Array(),
      welcomed: adds.map(({ claimed: { deviceId, keyPackageId } }) => ({ deviceId, keyPackageId })),
      nameDigest: await this.digestOf(nameData(result.newState)),
    });
    return { state: result.newState, epoch: next, leafAt: pending.at };
  }

  /**
   * How many devices come before this one in changing the group. The first is another one in every
   * epoch, so none is always the one the others wait for, and those that are gone wait for nothing.
   * Wire's clients take turns in the same way.
   */
  private turnOf(live: Live, belong: ReadonlySet<string>): number {
    const there = leavesOf(live.state).filter((leaf) => belong.has(leaf.deviceId));
    const own = there.findIndex((leaf) => leaf.deviceId === live.device.id);
    return own < 0 ? 0 : (own + live.record.epoch) % there.length;
  }

  /**
   * Adds the server's devices the group lacks, removes those it no longer has, and gives this
   * device's leaf new keys when it is time. A group that started over without its name gets it back
   * from a device that knows it. Each device does that for its own leaf, whenever it is
   * there: one that is away holds nobody up, and reads these commits like any other when it is back.
   */
  private async reconcile(live: Live, group: ServerGroup, when: When): Promise<void> {
    const leaves = leavesOf(live.state);
    const wanted = new Set(group.devices.map((d) => d.deviceId));
    const inTree = new Set(leaves.map((leaf) => leaf.deviceId));
    const removes = leaves
      .filter((leaf) => leaf.deviceId !== live.device.id && !wanted.has(leaf.deviceId))
      .map((leaf) => leaf.leafIndex);
    const missing = group.devices.filter(
      (d) => d.addable && d.deviceId !== live.device.id && !inTree.has(d.deviceId),
    );
    const name = await this.lostName(live, group);
    if (when === "inTurn" && (removes.length || missing.length || name)) {
      const before = this.turnOf(live, wanted);
      if (before > 0) {
        this.options.onTurn?.(live.conversationId, before * TURN_MS);
        return;
      }
    }
    const adds = await this.claim(
      live.conversationId,
      live.device,
      missing,
      live.state,
      live.context,
      name !== undefined || nameData(live.state) !== undefined,
    );
    const refreshOnly = !removes.length && !adds.length && !name;
    const due =
      Math.abs(this.now() - (live.record.leafAt ?? 0)) >= REFRESH_MS ||
      !takesNames(mls.getOwnLeafNode(live.state));
    if (refreshOnly && !due) return;
    let done: Awaited<ReturnType<SecretEngine["commit"]>>;
    try {
      done = await this.commit(
        live.conversationId,
        live.record.epoch,
        live.device,
        live.state,
        live.context,
        // Who is taken out reads this commit, so the name waits for the next one.
        { removes, adds, name: removes.length ? undefined : name },
      );
    } catch (error) {
      // The talk works without new keys too (a blocked one takes none): they come with a later sync.
      if (!refreshOnly || outOfDate(error) || reasonOf(error) === "DEVICE_NOT_FOUND") throw error;
      if (!(error instanceof SecretApiError))
        console.error("secret talk: no new keys this time", error);
      return;
    }
    await this.follow(live, done);
  }

  /** The live group is where this device's own commit led. */
  private async follow(
    live: Live,
    done: Awaited<ReturnType<SecretEngine["commit"]>>,
  ): Promise<void> {
    live.state = done.state;
    live.record.epoch = done.epoch;
    live.record.leafAt = done.leafAt;
    this.moved(live);
    live.deletes.push(K.pending(live.conversationId));
    await this.flush(live);
  }

  /**
   * The name of a group that started over without it, where this device knows it. One it knows that is
   * not the group's any more is forgotten: the group is called something this device never read.
   */
  private async lostName(live: Live, group: ServerGroup): Promise<Uint8Array | undefined> {
    if (nameData(live.state) || !live.name) return undefined;
    const name = await this.currentName(live.name, group);
    if (name) return everyoneTakesNames(live.state) ? name : undefined;
    live.name = undefined;
    await this.store.write([], [nameKey(live.conversationId)]);
    this.options.onName?.(live.conversationId, undefined);
    return undefined;
  }

  private async renameNow(
    conversationId: string,
    device: DeviceRecord,
    name: string,
  ): Promise<void> {
    for (let attempt = 1; ; attempt++) {
      // Who is gone is taken out first: they could read the commit that names the group.
      await this.syncNow(conversationId, undefined, device, "now");
      const record = await this.store.get<GroupRecord>(K.group(conversationId));
      if (!record) throw new SecretApiError("SECRET_TALK_NOT_READY");
      const live = await this.open(conversationId, undefined, record, device);
      const now = nameData(live.state);
      if (now && decodeName(now) === name) return;
      if (!everyoneTakesNames(live.state)) throw new SecretApiError("SECRET_NAME_NOT_YET");
      try {
        const done = await this.commit(
          conversationId,
          live.record.epoch,
          device,
          live.state,
          live.context,
          { name: encodeName(name) },
        );
        return await this.follow(live, done);
      } catch (error) {
        if (!outOfDate(error) || attempt === ATTEMPTS) throw error;
      }
    }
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
      const said = await this.store.get<Outgoing | Payload>(key);
      live.deletes.push(key);
      if (!said) return this.note(live, message.id, { kind: "unreadable", why: "failed" });
      return this.note(live, message.id, {
        kind: "message",
        sender: this.options.userId,
        seq: message.seq,
        // One that was on its way when this app was updated: version 1.
        ...("t" in said ? { payload: said } : said),
      });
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
      const said = decodePayload(result.message, result.aad);
      // The server names the sender too; the two must agree.
      if (!said || sender?.userId !== message.senderId)
        throw new Error("payload or sender do not match");
      this.note(live, message.id, {
        kind: "message",
        sender: sender.userId,
        seq: message.seq,
        ...said,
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
    const pending = await this.store.get<PendingRecord>(K.pending(live.conversationId));
    // Its fate is known now: it is this commit, or another one came first.
    if (pending) live.deletes.push(K.pending(live.conversationId));
    if (entry.restart) return this.leave(live);
    if (entry.deviceId === live.device.id) {
      if (pending?.epoch !== entry.epoch || !equalBytes(pending.commit, entry.commit))
        return this.leave(live);
      live.state = decodeState(pending.state);
      live.record.leafAt = pending.at;
    } else {
      try {
        const framed = mls.decode(mls.mlsMessageDecoder, entry.commit);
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
      } catch (error) {
        rethrowUnanswered(error);
        // Also a commit that brings in a leaf that is nobody's device: this device takes no part in that.
        return this.leave(live);
      }
    }
    if (!(await this.holdsWhatWasSaid(live.state, entry))) return this.leave(live);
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
    people: People,
    device: DeviceRecord,
    clientId: string,
    payload: Payload,
    files: Array<[assetId: string, sealed: StoredBytes]>,
  ): Promise<WireMessage> {
    for (let attempt = 1; ; attempt++) {
      let record = await this.store.get<GroupRecord>(K.group(conversationId));
      if (!record || attempt > 1) {
        await this.syncNow(conversationId, people, device, "now");
        record = await this.store.get<GroupRecord>(K.group(conversationId));
      }
      if (!record) throw new SecretApiError("SECRET_TALK_NOT_READY");
      const context = this.context(conversationId, people);
      const { bytes, aad, opening } = encodePayload(payload);
      const created = await mls.createApplicationMessage({
        context,
        state: decodeState(record.state),
        message: bytes,
        authenticatedData: aad,
      });
      // The used-up key is written away before the message leaves.
      await this.store.write([
        [K.group(conversationId), { ...record, state: encodeState(created.newState) }],
        [K.outgoing(conversationId, clientId), { payload, opening } satisfies Outgoing],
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
          assetsOf(payload),
        );
      } catch (error) {
        if (outOfDate(error) && attempt < ATTEMPTS) continue;
        throw error;
      }
      const plain: Plain = {
        kind: "message",
        sender: this.options.userId,
        seq: message.seq,
        payload,
        opening,
      };
      // An edit of a message unsent meanwhile says what that one said: it is not kept.
      const target = editedBy(plain);
      const kept =
        target === undefined ||
        (await this.store.get(K.plain(conversationId, target))) !== undefined;
      const said: Array<[string, unknown]> = kept
        ? [[K.plain(conversationId, message.id), plain]]
        : [];
      const contents = files.map(([assetId, sealed]): [string, unknown] => [
        K.file(conversationId, message.id, assetId),
        sealed,
      ]);
      const sent = [
        K.outgoing(conversationId, clientId),
        ...(await waitingEntries(this.store, conversationId, clientId)),
      ];
      // A device without room for the files still knows what it said; it downloads them again.
      await this.store.write([...said, ...contents], sent).catch((error) => {
        if (!contents.length) throw error;
        return this.store.write(said, sent);
      });
      if (kept) this.options.onPlain?.(conversationId, [[message.id, plain]], []);
      return message;
    }
  }
}
