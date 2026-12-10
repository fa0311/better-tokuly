import { Code, ConnectError } from "@connectrpc/connect";
import { identity } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { solveProofOfWork, withChallenge } from "./challenge";

/**
 * A challenge whose answer is known: the key of counter 1234 for this salt
 * and nonce (the same vector as the server's test in
 * `backend/crates/identity/src/challenge.rs`).
 */
const SALT = "000102030405060708090a0b0c0d0e0f";
const NONCE = "101112131415161718191a1b1c1d1e1f";
const KEY = "215125078bf4740bd6d3d33bdb11917757c7ef7033703ae013f739d1612f7c85";
const challenge = (overrides: object = {}) =>
  JSON.stringify({
    parameters: {
      algorithm: "SHA-256",
      cost: 1,
      expiresAt: 1_800_000_000,
      keyLength: 32,
      keyPrefix: KEY.slice(0, 32),
      keySignature: "aa",
      nonce: NONCE,
      salt: SALT,
      ...overrides,
    },
    signature: "bb",
  });

function refusal(reason: string) {
  const error = new ConnectError("refused", Code.FailedPrecondition);
  error.metadata.set("x-tokuly-error", reason);
  return error;
}

describe("solveProofOfWork", () => {
  it("finds the counter and sends the challenge back as it came", async () => {
    const pause = vi.fn(() => Promise.resolve());
    const answer = JSON.parse(await solveProofOfWork(challenge(), pause));
    expect(answer.solution).toEqual({ counter: 1234, derivedKey: KEY });
    expect(answer.challenge).toEqual(JSON.parse(challenge()));
  });

  it("refuses an algorithm it does not compute and a prefix that is not hex", async () => {
    await expect(solveProofOfWork(challenge({ algorithm: "ARGON2ID" }))).rejects.toThrow(
      "not known",
    );
    await expect(solveProofOfWork(challenge({ keyPrefix: "zz" }))).rejects.toThrow("not hex");
  });
});

describe("withChallenge", () => {
  const pow = () => Promise.resolve({ kind: identity.ChallengeKind.POW, pow: challenge() });

  it("asks for nothing where the server takes the request", async () => {
    const getChallenge = vi.fn(pow);
    const call = vi.fn(async (response: string) => `ok ${response}`);
    expect(await withChallenge(call, getChallenge)).toBe("ok ");
    expect(getChallenge).not.toHaveBeenCalled();
  });

  it("answers the challenge the server asks for and sends the request again", async () => {
    const call = vi.fn(async (response: string) => {
      if (!response) throw refusal("CHALLENGE_REQUIRED");
      return JSON.parse(response).solution.counter as number;
    });
    expect(await withChallenge(call, pow)).toBe(1234);
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("leaves every other refusal, and a kind it cannot answer, as they are", async () => {
    const taken = refusal("EMAIL_TAKEN");
    await expect(withChallenge(() => Promise.reject(taken), pow)).rejects.toBe(taken);
    const required = refusal("CHALLENGE_REQUIRED");
    const unknown = () => Promise.resolve({ kind: 99 as identity.ChallengeKind, pow: "" });
    await expect(withChallenge(() => Promise.reject(required), unknown)).rejects.toBe(required);
  });
});
