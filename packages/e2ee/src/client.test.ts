import { describe, expect, it } from "vitest";
import { E2ee, type E2eeEnvelopeData } from "./index.js";
import { InMemoryKeyStore } from "./store.js";
import type { DeviceBundle, PublishedBundle } from "./types.js";

/**
 * A stand-in for `E2eeService`: published bundles live here, and every
 * `GetKeyBundle` fetch consumes one one-time prekey like the server does.
 */
class FakeDirectory {
  private readonly devices = new Map<
    string,
    Map<string, { bundle: PublishedBundle; preKeys: Map<number, Uint8Array> }>
  >();

  publish(userId: string, published: PublishedBundle): void {
    let devices = this.devices.get(userId);
    if (!devices) {
      devices = new Map();
      this.devices.set(userId, devices);
    }
    devices.set(published.deviceId, {
      bundle: published,
      preKeys: new Map(published.oneTimePrekeys.map((preKey) => [preKey.id, preKey.key])),
    });
  }

  fetchBundles = async (userId: string): Promise<DeviceBundle[]> => {
    const devices = this.devices.get(userId);
    if (!devices) return [];
    const bundles: DeviceBundle[] = [];
    for (const [deviceId, device] of devices) {
      const { bundle, preKeys } = device;
      const first = preKeys.keys().next();
      const oneTimePrekey = first.done
        ? undefined
        : { id: first.value, key: preKeys.get(first.value)! };
      if (oneTimePrekey) preKeys.delete(oneTimePrekey.id);
      bundles.push({
        deviceId,
        identityKey: bundle.identityKey,
        identitySignKey: bundle.identitySignKey,
        registrationId: bundle.registrationId,
        signedPrekeyId: bundle.signedPrekeyId,
        signedPrekeyKey: bundle.signedPrekeyKey,
        signedPrekeySignature: bundle.signedPrekeySignature,
        oneTimePrekey,
      });
    }
    return bundles;
  };
}

interface TestDevice {
  userId: string;
  deviceId: string;
  e2ee: E2ee;
  store: InMemoryKeyStore;
}

async function makeDevice(
  directory: FakeDirectory,
  userId: string,
  deviceId: string,
): Promise<TestDevice> {
  const store = new InMemoryKeyStore();
  const e2ee = await E2ee.create({
    store,
    userId,
    deviceId,
    fetchBundles: directory.fetchBundles,
  });
  const bundle = await e2ee.publishKeyBundle(5);
  directory.publish(userId, bundle);
  return { userId, deviceId, e2ee, store };
}

const text = (value: string) => new TextEncoder().encode(value);
const utf8 = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

describe("X3DH + double ratchet", () => {
  it("opens a session from a key bundle and ratchets both ways", async () => {
    const directory = new FakeDirectory();
    const alice = await makeDevice(directory, "alice", "alice-laptop");
    const bob = await makeDevice(directory, "bob", "bob-phone");

    const hello = await alice.e2ee.encryptForPeer("bob", text("hello bob"));
    expect(hello.version).toBe(1);
    expect(hello.senderUserId).toBe("alice");
    expect(hello.senderDeviceId).toBe("alice-laptop");
    // One copy per reachable device: bob's phone only (alice has no other device).
    expect(hello.ciphertexts).toHaveLength(1);
    expect(hello.ciphertexts[0]!.type).toBe("prekey");
    expect(hello.ciphertexts[0]!.deviceId).toBe("bob-phone");

    const opened = await bob.e2ee.decryptFromPeer(hello);
    expect(utf8(opened!)).toBe("hello bob");

    // Bob's first reply rides the session the PreKey message opened: whisper.
    const reply = await bob.e2ee.encryptForPeer("alice", text("hi alice"));
    expect(reply.ciphertexts[0]!.type).toBe("whisper");
    expect(utf8((await alice.e2ee.decryptFromPeer(reply))!)).toBe("hi alice");

    // And the ratchet keeps turning in both directions.
    const again = await alice.e2ee.encryptForPeer("bob", text("second"));
    expect(again.ciphertexts[0]!.type).toBe("whisper");
    expect(utf8((await bob.e2ee.decryptFromPeer(again))!)).toBe("second");
  });

  it("delivers out-of-order messages", async () => {
    const directory = new FakeDirectory();
    const alice = await makeDevice(directory, "alice", "alice-laptop");
    const bob = await makeDevice(directory, "bob", "bob-phone");

    // The first message opens the session; the ratchet messages after it
    // may arrive in any order — skipped keys are filled on demand.
    const opener = await alice.e2ee.encryptForPeer("bob", text("warmup"));
    expect(utf8((await bob.e2ee.decryptFromPeer(opener))!)).toBe("warmup");

    const first = await alice.e2ee.encryptForPeer("bob", text("one"));
    const second = await alice.e2ee.encryptForPeer("bob", text("two"));
    const third = await alice.e2ee.encryptForPeer("bob", text("three"));

    expect(utf8((await bob.e2ee.decryptFromPeer(third))!)).toBe("three");
    expect(utf8((await bob.e2ee.decryptFromPeer(first))!)).toBe("one");
    expect(utf8((await bob.e2ee.decryptFromPeer(second))!)).toBe("two");
  });

  it("survives a restart: sessions persist in the KeyStore", async () => {
    const directory = new FakeDirectory();
    const alice = await makeDevice(directory, "alice", "alice-laptop");
    const bobStore = new InMemoryKeyStore();
    const bob = await E2ee.create({
      store: bobStore,
      userId: "bob",
      deviceId: "bob-phone",
      fetchBundles: directory.fetchBundles,
    });
    directory.publish("bob", await bob.publishKeyBundle(5));

    const opener = await alice.e2ee.encryptForPeer("bob", text("before restart"));
    expect(utf8((await bob.decryptFromPeer(opener))!)).toBe("before restart");

    // A new engine over the same store picks the session back up.
    const bobAgain = await E2ee.create({
      store: bobStore,
      userId: "bob",
      deviceId: "bob-phone",
      fetchBundles: directory.fetchBundles,
    });
    const envelope = await alice.e2ee.encryptForPeer("bob", text("after restart"));
    expect(utf8((await bobAgain.decryptFromPeer(envelope))!)).toBe("after restart");
  });

  it("rejects a tampered ciphertext", async () => {
    const directory = new FakeDirectory();
    const alice = await makeDevice(directory, "alice", "alice-laptop");
    const bob = await makeDevice(directory, "bob", "bob-phone");

    const envelope = await alice.e2ee.encryptForPeer("bob", text("signed"));
    const copy = envelope.ciphertexts[0]!;
    copy.ciphertext[copy.ciphertext.length - 1] =
      (copy.ciphertext[copy.ciphertext.length - 1]! + 1) % 256;
    await expect(bob.e2ee.decryptFromPeer(envelope)).rejects.toThrow();
  });

  it("encrypts one copy per device, including the sender's own other devices", async () => {
    const directory = new FakeDirectory();
    const laptop = await makeDevice(directory, "alice", "alice-laptop");
    const phone = await makeDevice(directory, "alice", "alice-phone");
    const bob = await makeDevice(directory, "bob", "bob-phone");
    void laptop;

    const envelope = await phone.e2ee.encryptForPeer("bob", text("for everyone"));
    // bob-phone + alice-laptop (the sender's other device).
    expect(envelope.ciphertexts).toHaveLength(2);
    expect(envelope.ciphertexts.map((c) => c.deviceId).sort()).toEqual([
      "alice-laptop",
      "bob-phone",
    ]);

    // Each device picks its own copy; the laptop's copy resolves the session
    // against sender user "alice", not against the peer.
    expect(utf8((await bob.e2ee.decryptFromPeer(envelope))!)).toBe("for everyone");
    expect(utf8((await laptop.e2ee.decryptFromPeer(envelope))!)).toBe("for everyone");
    // The sending device itself has no copy.
    expect(await phone.e2ee.decryptFromPeer(envelope)).toBeNull();
  });

  it("returns null for an envelope without a copy for this device", async () => {
    const directory = new FakeDirectory();
    const alice = await makeDevice(directory, "alice", "alice-laptop");
    await makeDevice(directory, "bob", "bob-phone");
    const carol = await makeDevice(directory, "carol", "carol-phone");

    const envelope: E2eeEnvelopeData = await alice.e2ee.encryptForPeer(
      "bob",
      text("not for carol"),
    );
    expect(await carol.e2ee.decryptFromPeer(envelope)).toBeNull();
  });
});
