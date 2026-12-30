import * as mls from "ts-mls";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { type NewCommit, SecretApiError, SecretEngine, type TakenCommit } from "./engine";
import { encodeName, NAME_EXTENSION, namesIn } from "./name";
import type { SecretStore } from "./store";
import {
  type Client,
  client,
  FakeServer,
  plainOf,
  say,
  sync,
  texts,
  toldOf,
} from "./testing/server";
import { desk, STORES } from "./testing/stores";

const person = (n: number) => `0a000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
const [HANA, SORA, RIKU, YUI] = [person(1), person(2), person(3), person(4)] as [
  string,
  string,
  string,
  string,
];

/** The devices of a client's group, by whose they are. */
const peopleIn = async (c: Client) =>
  (await c.engine.devices(c.conversationId))?.now.map((device) => device.userId).sort();

/** `ExpandWithLabel` of RFC 9420, section 8. */
function expandWithLabel(
  kdf: mls.CiphersuiteImpl["kdf"],
  secret: Uint8Array,
  label: string,
  of: Uint8Array,
) {
  const vector = (bytes: Uint8Array) =>
    bytes.length < 64
      ? [bytes.length, ...bytes]
      : [0x40 | (bytes.length >> 8), bytes.length & 0xff, ...bytes];
  const info = [
    0,
    kdf.size,
    ...vector(new TextEncoder().encode(`MLS 1.0 ${label}`)),
    ...vector(of),
  ];
  return kdf.expand(secret, Uint8Array.from(info), kdf.size);
}

/**
 * The epoch authenticator (RFC 9420, sections 8 and 8.7) of `next` as somebody works it out who has the
 * init secret of the epoch before and nothing of the commit but what the group's context says.
 */
async function guessedAuthenticator(before: mls.ClientState, next: mls.ClientState) {
  const { kdf } = await mls.getCiphersuiteImpl("MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519");
  const { groupId, epoch, treeHash, confirmedTranscriptHash, extensions } = next.groupContext;
  expect(extensions).toEqual([]);
  const context = Uint8Array.from([
    ...[0, 1, 0, 1, groupId.length, ...groupId],
    ...new Uint8Array(new BigUint64Array([epoch]).buffer).reverse(),
    ...[
      treeHash.length,
      ...treeHash,
      confirmedTranscriptHash.length,
      ...confirmedTranscriptHash,
      0,
    ],
  ]);
  const zeros = new Uint8Array(kdf.size);
  const joiner = await expandWithLabel(
    kdf,
    await kdf.extract(before.keySchedule.initSecret, zeros),
    "joiner",
    context,
  );
  const secret = await expandWithLabel(kdf, await kdf.extract(joiner, zeros), "epoch", context);
  return expandWithLabel(kdf, secret, "authentication", new Uint8Array());
}

describe.each(STORES)("a secret talk of a group, kept in %s", (_, newStore) => {
  let server: FakeServer;
  let talk: string;

  beforeEach(() => {
    server = new FakeServer();
    talk = "";
  });

  async function device(userId: string, session: string, store: SecretStore = newStore()) {
    const c = await client(server, userId, session, talk, store, undefined);
    await c.engine.prepare();
    return c;
  }

  /** A group of these people, with a device each, all in it. */
  async function groupOf(...people: string[]): Promise<Client[]> {
    talk = server.groupTalk([...people]);
    const clients: Client[] = [];
    for (const [i, userId] of people.entries()) clients.push(await device(userId, `s${i}`));
    for (const c of clients) expect(await sync(c)).toBe("ready");
    return clients;
  }

  it("is read by everyone in it, and made by one commit", async () => {
    const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
    expect(server.epoch(talk)).toBe(1);
    await say(hana, "hello");
    await sync(sora);
    await say(sora, "hi");
    for (const c of [hana, sora, riku]) {
      await sync(c);
      expect(await texts(c)).toEqual(["hello", "hi"]);
      expect(await peopleIn(c)).toEqual([HANA, SORA, RIKU]);
    }
  });

  it("lets somebody in while others send, and out again, who reads nothing said after", async () => {
    const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
    await say(sora, "before Yui");
    server.addMember(talk, YUI);
    const yui = await device(YUI, "y1");
    // Hana adds Yui while Sora and Riku write.
    await Promise.all([sync(hana), say(sora, "while Yui comes"), say(riku, "and so do I")]);
    expect(await sync(yui)).toBe("ready");
    await say(yui, "hello all");
    await say(hana, "welcome");
    for (const c of [hana, sora, riku, yui]) await sync(c);
    for (const c of [hana, sora, riku]) {
      const said = await texts(c);
      expect(said).toHaveLength(5);
      expect(said).not.toContain("<failed>");
      expect(said.slice(-2)).toEqual(["hello all", "welcome"]);
    }
    expect((await texts(yui)).filter((text) => text !== "<before>").slice(-2)).toEqual([
      "hello all",
      "welcome",
    ]);
    expect(await texts(yui)).toContain("<before>");

    // Yui is removed while Sora and Riku write; nobody's app has taken Yui's device out yet.
    const kept = new Map(await yui.store.list<Uint8Array>(""));
    server.removeMember(talk, YUI);
    const after = await Promise.all([say(sora, "without Yui"), say(riku, "me too")]);
    for (const c of [hana, sora, riku]) {
      await sync(c);
      expect((await texts(c)).slice(-2).sort()).toEqual(["me too", "without Yui"]);
      expect(await peopleIn(c)).toEqual([HANA, SORA, RIKU]);
    }

    // Yui's app is told so and lets go of the keys; what Yui read stays.
    await expect(sync(yui)).rejects.toMatchObject({ reason: "CONVERSATION_NOT_FOUND" });
    expect(await yui.store.keys(`group/${talk}`)).toEqual([]);
    expect(await texts(yui)).toContain("welcome");

    // An app that keeps them all the same, and is handed the messages, cannot open one.
    const { state } = kept.get(`group/${talk}`) as unknown as { state: Uint8Array };
    const cs = await mls.getCiphersuiteImpl("MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519");
    for (const message of after) {
      const own = mls.decode(mls.clientStateDecoder, state) as mls.ClientState;
      const framed = mls.decode(
        mls.mlsMessageDecoder,
        message.encrypted?.ciphertext as Uint8Array,
      ) as mls.MlsPrivateMessage;
      await expect(
        mls.processMessage({
          context: { cipherSuite: cs, authService: mls.unsafeTestingAuthenticationService },
          state: own,
          message: framed,
        }),
      ).rejects.toThrow();
    }
  });

  it("shuts out who was removed also when one device is left alone", async () => {
    const [hana, sora] = (await groupOf(HANA, SORA)) as [Client, Client];
    const stateOf = async (c: Client) => {
      const record = await c.store.get<{ state: Uint8Array }>(`group/${talk}`);
      return mls.decode(mls.clientStateDecoder, record?.state as Uint8Array) as mls.ClientState;
    };
    const before = await stateOf(sora);
    server.removeMember(talk, SORA);
    await sync(hana);
    expect(await peopleIn(hana)).toEqual([HANA]);
    const alone = await stateOf(hana);
    // The commit has a path of no nodes: its secret is the leaf's, not zeros, which anybody knows.
    expect(alone.keySchedule.epochAuthenticator).not.toEqual(
      await guessedAuthenticator(before, alone),
    );
  });

  it("lets somebody who was removed in again, who cannot read what was said meanwhile", async () => {
    const [hana, sora] = (await groupOf(HANA, SORA)) as [Client, Client];
    await say(hana, "one");
    await sync(sora);
    server.removeMember(talk, SORA);
    const meanwhile = await say(hana, "two");
    server.addMember(talk, SORA);
    await sync(hana);
    expect(await sync(sora)).toBe("ready");
    await say(hana, "three");
    await sync(sora);
    expect(await texts(sora)).toEqual(["one", "<before>", "three"]);
    expect(await plainOf(sora, meanwhile.id)).toEqual({ kind: "unreadable", why: "before" });
  });

  it("settles two commits of one moment: each does what it was for", async () => {
    const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
    // One adds, one removes, from what each read of the group a moment apart.
    server.addMember(talk, YUI);
    const yui = await device(YUI, "y1");
    const hanaSyncs = sync(hana);
    server.removeMember(talk, RIKU);
    await Promise.all([hanaSyncs, sync(sora)]);
    for (const c of [hana, sora]) await sync(c);
    expect(await sync(yui)).toBe("ready");
    for (const c of [hana, sora, yui]) expect(await peopleIn(c)).toEqual([HANA, SORA, YUI]);
    await expect(sync(riku)).rejects.toMatchObject({ reason: "CONVERSATION_NOT_FOUND" });
    await say(yui, "here");
    for (const c of [hana, sora]) {
      await sync(c);
      expect((await texts(c)).at(-1)).toBe("here");
    }
  });

  it("replaces a device: the old one is out before the next message, the new one is in", async () => {
    const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
    const old = server.deviceOf("s2");
    server.signOut("s2");
    await say(sora, "is Riku gone?");
    expect(await peopleIn(sora)).toEqual([HANA, SORA]);
    const phone = await device(RIKU, "s2-again");
    await sync(hana);
    expect(await sync(phone)).toBe("ready");
    await say(phone, "a new phone");
    for (const c of [hana, sora]) {
      await sync(c);
      expect((await texts(c)).at(-1)).toBe("a new phone");
      const devices = await c.engine.devices(talk);
      expect(devices?.now.map((d) => d.deviceId)).not.toContain(old);
      expect(devices?.changes.map((x) => [x.change, x.userId])).toEqual([
        ["left", RIKU],
        ["joined", RIKU],
      ]);
    }
    // The browser that was signed out comes back as a device of its own.
    expect(await sync(riku)).toBe("waiting");
  });

  it("takes turns where everybody hears of a change at once, and does not wait for who sends", async () => {
    const people = [HANA, SORA, RIKU];
    talk = server.groupTalk([...people]);
    const waits = new Map<string, number>();
    const clients: Client[] = [];
    for (const userId of people) {
      const store = newStore();
      const engine = await SecretEngine.create({
        desk,
        api: server.session(userId, userId),
        store,
        userId,
        sessionId: userId,
        onTurn: (_, inMs) => waits.set(userId, inMs),
      });
      await engine.prepare();
      clients.push({ userId, engine, store, people: undefined, conversationId: talk });
    }
    for (const c of clients) await sync(c);
    server.addMember(talk, YUI);
    const yui = await device(YUI, "y1");
    const epoch = server.epoch(talk);
    // Told at the same moment: one of them acts, the others say when they would.
    await Promise.all(clients.map((c) => sync(c, "inTurn")));
    expect(server.epoch(talk)).toBe(epoch + 1);
    expect([...waits.values()].sort()).toEqual([1000, 2000]);
    expect(server.usable(server.deviceOf("y1"))).toHaveLength(19);
    // Their turn comes, and there is nothing left to do.
    for (const c of clients) expect(await sync(c)).toBe("ready");
    expect(server.epoch(talk)).toBe(epoch + 1);
    expect(await sync(yui)).toBe("ready");

    // The next change is another device's to make first, and who has something to say makes it at once.
    server.removeMember(talk, YUI);
    waits.clear();
    for (const c of clients) {
      if (server.epoch(talk) > epoch + 1) break;
      await sync(c, "inTurn");
    }
    const [first] = clients as [Client];
    await say(first, "goodbye");
    expect(await peopleIn(first)).toEqual([HANA, SORA, RIKU]);
  });

  it("takes part in no group that is another one than its commit told the server", async () => {
    const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
    // Riku is removed. Sora's app says it took Riku's device out, and leaves it in.
    server.removeMember(talk, RIKU);
    const api = server.session(SORA, "s1");
    const own = server.deviceOf("s1");
    const record = await sora.store.get<{ state: Uint8Array }>(`group/${talk}`);
    const state = mls.decode(mls.clientStateDecoder, record?.state as Uint8Array);
    const { commit } = await mls.createCommit({
      context: {
        cipherSuite: await mls.getCiphersuiteImpl("MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519"),
        authService: mls.unsafeTestingAuthenticationService,
      },
      state: state as mls.ClientState,
    });
    const lie: NewCommit = {
      epoch: server.epoch(talk),
      commit: mls.encode(mls.mlsMessageEncoder, commit),
      restart: false,
      deviceIds: [server.deviceOf("s0"), own],
      welcome: new Uint8Array(),
      welcomed: [],
      nameDigest: new Uint8Array(),
    };
    // The truth would be refused.
    await expect(
      api.commit(talk, own, { ...lie, deviceIds: [...lie.deviceIds, server.deviceOf("s2")] }),
    ).rejects.toMatchObject({ reason: "GROUP_CHANGED" });
    await api.commit(talk, own, lie);
    const said = await say(hana, "between us");
    // Hana did not go along: the message is in a group of Hana's making.
    expect(said.encrypted?.epoch).toBe(server.epoch(talk));
    expect(await peopleIn(hana)).toEqual([HANA, SORA]);
    await sync(sora);
    expect((await texts(sora)).at(-1)).toBe("between us");
    expect(await texts(riku)).toEqual([]);
  });

  it("gives up on a server that refuses every try, and says why", async () => {
    const [hana] = (await groupOf(HANA, SORA)) as [Client];
    const api = server.session(HANA, "s0");
    const engine = await SecretEngine.create({
      desk,
      api: {
        ...api,
        sendEncrypted: async () => {
          throw new SecretApiError("GROUP_CHANGED");
        },
      },
      store: hana.store,
      userId: HANA,
      sessionId: "s0",
    });
    await expect(
      engine.send(talk, undefined, "c", { t: "text", text: "hi" }),
    ).rejects.toMatchObject({ reason: "GROUP_CHANGED" });
  });

  it("has a safety number for each two people, which a third's device leaves as it is", async () => {
    const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
    const number = async (c: Client, other: Client) => {
      const safety = await c.engine.safety(talk, other.userId);
      return safety?.code as string;
    };
    const withSora = await number(hana, sora);
    expect(await number(sora, hana)).toBe(withSora);
    expect(await number(hana, riku)).not.toBe(withSora);
    expect(await number(sora, riku)).not.toBe(withSora);

    // Hana scans both, and is told whose it was.
    expect(await hana.engine.compare(talk, await number(sora, hana))).toEqual({ same: SORA });
    expect(await hana.engine.compare(talk, await number(riku, hana))).toEqual({ same: RIKU });
    // What Sora shows to Riku is none of Hana's.
    expect(await hana.engine.compare(talk, await number(sora, riku))).toBe("different");
    const marks = async () => {
      const compared = (await hana.engine.devices(talk))?.compared ?? {};
      return Object.fromEntries(Object.entries(compared).map(([id, mark]) => [id, mark.current]));
    };
    expect(await marks()).toEqual({ [SORA]: true, [RIKU]: true });

    // Riku signs in elsewhere: what is between Hana and Sora stays.
    await device(RIKU, "phone");
    for (const c of [hana, sora, riku]) await sync(c);
    expect(await number(hana, sora)).toBe(withSora);
    expect(await marks()).toEqual({ [SORA]: true, [RIKU]: false });
    // Hana does: both have another one to compare with.
    await device(HANA, "phone");
    await sync(hana);
    expect(await number(hana, sora)).not.toBe(withSora);
    expect(await marks()).toEqual({ [SORA]: false, [RIKU]: false });
  });

  const suite = () => mls.getCiphersuiteImpl("MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519");

  /** KeyPackages of an app from before there were names, in the place of the device's own. */
  async function asOldApp(c: Client, session: string) {
    const cs = await suite();
    const kept = await c.store.get<{ id: string; signKey: Uint8Array; publicKey: Uint8Array }>(
      "device",
    );
    if (!kept) throw new Error("no device");
    const seconds = BigInt(Math.floor(Date.now() / 1000));
    const made = await mls.generateKeyPackageWithKey({
      credential: {
        credentialType: mls.defaultCredentialTypes.basic,
        identity: new TextEncoder().encode(`${c.userId}:${kept.id}`),
      },
      cipherSuite: cs,
      signatureKeyPair: { signKey: kept.signKey, publicKey: kept.publicKey },
      lifetime: { notBefore: seconds - 60n, notAfter: seconds + 86_400n },
    });
    const keyPackage = mls.encode(mls.keyPackageEncoder, made.publicPackage);
    server.replacePackages(server.deviceOf(session), [
      { keyPackage, expiresAt: Date.now() + 86_400_000 },
    ]);
  }

  describe("and its name", () => {
    const nameOf = async (c: Client) => (await namesIn(c.store))[talk];
    const stateOf = async (c: Client) => {
      const record = await c.store.get<{ state: Uint8Array }>(`group/${talk}`);
      return mls.decode(mls.clientStateDecoder, record?.state as Uint8Array) as mls.ClientState;
    };
    const openContext = async () => ({
      cipherSuite: await suite(),
      authService: mls.unsafeTestingAuthenticationService,
    });
    const commits = () => server.session(HANA, "s0").listCommits(talk, 0);

    it("is read by everyone in it and who joins later, and by nobody else", async () => {
      const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
      const names = ["旅", "🏝".repeat(50), "旅"];
      for (const name of names) {
        await hana.engine.rename(talk, name);
        for (const c of [sora, riku]) await sync(c);
        for (const c of [hana, sora, riku]) expect(await nameOf(c)).toBe(name);
      }
      server.addMember(talk, YUI);
      const yui = await device(YUI, "y1");
      await sync(sora);
      expect(await sync(yui)).toBe("ready");
      expect(await nameOf(yui)).toBe("旅");
      await say(yui, "hello");
      await sync(hana);
      expect(await texts(hana)).toEqual(["hello"]);

      for (const name of names)
        expect(toldOf(server.heard, new TextEncoder().encode(name))).toBe(false);
      const [, first, second, third] = await commits();
      // One letter or fifty: the server sees no difference, nor that a name came back.
      expect(second?.commit).toHaveLength(first?.commit.length as number);
      expect(third?.nameDigest).toHaveLength(32);
      expect(third?.nameDigest).not.toEqual(first?.nameDigest);
      // A commit that is no private message would have it in the clear.
      for (const { commit } of [first, second, third] as TakenCommit[])
        expect(mls.decode(mls.mlsMessageDecoder, commit)?.wireformat).toBe(
          mls.wireformats.mls_private_message,
        );
    });

    it("is not changed twice for the same name", async () => {
      const [hana] = (await groupOf(HANA, SORA)) as [Client];
      await hana.engine.rename(talk, "trip");
      const epoch = server.epoch(talk);
      await hana.engine.rename(talk, "trip");
      expect(server.epoch(talk)).toBe(epoch);
    });

    it("is changed by the owner and admins, and no device follows somebody who does it all the same", async () => {
      const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
      await hana.engine.rename(talk, "trip");
      await sync(sora);
      await expect(sora.engine.rename(talk, "Sora's")).rejects.toMatchObject({
        reason: "NOT_ALLOWED",
      });
      expect(await nameOf(sora)).toBe("trip");

      // Sora's app says that the name stays, and gives another one.
      const state = await stateOf(sora);
      const { commit } = await mls.createCommit({
        context: await openContext(),
        state,
        extraProposals: [
          {
            proposalType: mls.defaultProposalTypes.group_context_extensions,
            groupContextExtensions: {
              extensions: [
                mls.makeCustomExtension({
                  extensionType: NAME_EXTENSION,
                  extensionData: encodeName("Sora's"),
                }),
              ],
            },
          },
        ],
      });
      const last = (await commits()).at(-1) as TakenCommit;
      await server.session(SORA, "s1").commit(talk, server.deviceOf("s1"), {
        epoch: server.epoch(talk),
        commit: mls.encode(mls.mlsMessageEncoder, commit),
        restart: false,
        deviceIds: last.deviceIds,
        welcome: new Uint8Array(),
        welcomed: [],
        nameDigest: last.nameDigest,
      });
      // They start over, under the name they had.
      await sync(hana);
      expect(await sync(riku)).toBe("ready");
      for (const c of [hana, riku]) expect(await nameOf(c)).toBe("trip");
      await say(riku, "still here");
      await sync(hana);
      expect((await texts(hana)).at(-1)).toBe("still here");
    });

    it("comes back after the group started over on a device that did not know it", async () => {
      const [hana, sora] = (await groupOf(HANA, SORA)) as [Client, Client];
      await hana.engine.rename(talk, "trip");
      await sync(sora);
      // Every device of the group is signed out; Sora's phone never was in it.
      for (const session of ["s0", "s1"]) server.signOut(session);
      const phone = await device(SORA, "phone");
      expect(await sync(phone)).toBe("ready");
      expect(await nameOf(phone)).toBeUndefined();
      // Hana's browser is a new device, which kept the name.
      await hana.engine.prepare();
      await sync(phone);
      expect(await sync(hana)).toBe("ready");
      await sync(phone);
      for (const c of [hana, phone]) expect(await nameOf(c)).toBe("trip");
    });

    it("does not come back when the group has another one since", async () => {
      const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
      await hana.engine.rename(talk, "trip");
      await sync(riku);
      await hana.engine.rename(talk, "secret trip");
      for (const session of ["s0", "s1", "s2"]) server.signOut(session);
      // Riku starts it over with an old name in hand.
      await riku.engine.prepare();
      expect(await sync(riku)).toBe("ready");
      expect(await sync(riku)).toBe("ready");
      expect(await nameOf(riku)).toBeUndefined();
      await sora.engine.prepare();
      await sync(riku);
      await sync(sora);
      expect(await nameOf(sora)).toBeUndefined();
    });

    it("is given once who was removed is out, who cannot read it", async () => {
      const [hana, sora, riku] = (await groupOf(HANA, SORA, RIKU)) as [Client, Client, Client];
      await sync(riku);
      const kept = await stateOf(riku);
      server.removeMember(talk, RIKU);
      await hana.engine.rename(talk, "without Riku");
      await sync(sora);
      expect(await nameOf(sora)).toBe("without Riku");
      const { commit } = (await commits()).at(-1) as TakenCommit;
      await expect(
        mls.processMessage({
          context: await openContext(),
          state: kept,
          message: mls.decode(mls.mlsMessageDecoder, commit) as mls.MlsPrivateMessage,
        }),
      ).rejects.toThrow();
      // Riku's app is told, and forgets what the group was called.
      await riku.engine.left(talk);
      expect(await nameOf(riku)).toBeUndefined();
    });

    it("waits for a device whose app knows no names, and keeps one out until it does", async () => {
      talk = server.groupTalk([HANA, SORA]);
      const hana = await device(HANA, "s0");
      const sora = await device(SORA, "s1");
      await asOldApp(sora, "s1");
      await sync(hana);
      expect(await peopleIn(hana)).toEqual([HANA, SORA]);
      await expect(hana.engine.rename(talk, "trip")).rejects.toMatchObject({
        reason: "SECRET_NAME_NOT_YET",
      });
      server.signOut("s1");
      await hana.engine.rename(talk, "trip");
      const phone = await device(SORA, "phone");
      await asOldApp(phone, "phone");
      await sync(hana);
      expect(await peopleIn(hana)).toEqual([HANA]);
      // The app is updated: it looks after its KeyPackages, and is let in.
      await phone.engine.prepare();
      vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 11 * 60 * 1000 });
      await sync(hana);
      vi.useRealTimers();
      expect(await sync(phone)).toBe("ready");
      expect(await nameOf(phone)).toBe("trip");
    });
  });

  describe("and a device whose app knows no names", () => {
    it("does not use up what may be claimed of the others", async () => {
      talk = server.groupTalk([HANA, SORA]);
      const hana = await device(HANA, "s0");
      await sync(hana);
      await hana.engine.rename(talk, "trip");
      const sora = await device(SORA, "s1");
      await asOldApp(sora, "s1");
      for (let i = 0; i < 40; i++) await sync(hana);
      server.addMember(talk, YUI);
      const yui = await device(YUI, "y1");
      await sync(hana);
      expect(await sync(yui)).toBe("ready");
    });

    it("does not stop a name from coming back to a group that started over", async () => {
      const [hana, sora] = (await groupOf(HANA, SORA)) as [Client, Client];
      await hana.engine.rename(talk, "trip");
      await sync(sora);
      for (const session of ["s0", "s1"]) server.signOut(session);
      const phone = await device(SORA, "phone");
      await sync(phone);
      await hana.engine.prepare();
      await sync(phone);
      const old = await device(SORA, "old");
      await asOldApp(old, "old");
      expect(await sync(hana)).toBe("ready");
      await sync(phone);
      expect((await namesIn(phone.store))[talk]).toBe("trip");
    });
  });

  it("holds twenty people, and one commit takes several of them out", async () => {
    const people = Array.from({ length: 20 }, (_, i) => person(i + 1));
    const clients = await groupOf(...people);
    expect(server.epoch(talk)).toBe(1);
    for (const userId of people.slice(15)) server.removeMember(talk, userId);
    await say(clients[7] as Client, "fifteen of us");
    expect(server.epoch(talk)).toBe(2);
    for (const c of clients.slice(0, 15)) {
      await sync(c);
      expect(await texts(c)).toEqual(["fifteen of us"]);
    }
  }, 30_000);
});
