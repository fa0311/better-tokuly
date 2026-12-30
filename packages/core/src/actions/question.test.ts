import { describe, expect, it } from "vitest";
import { REFUSED, refusedBy, sendYes } from "./question";

const asked = () => {
  const happened: string[] = [];
  return {
    happened,
    question: {
      said: { current: false },
      busy: (on: boolean) => void happened.push(on ? "busy" : "idle"),
      close: () => void happened.push("closed"),
    },
  };
};

describe("sendYes", () => {
  it("keeps the question, busy, until the answer is in", async () => {
    const { happened, question } = asked();
    let answer = () => {};
    const sent = sendYes(question, () => new Promise<void>((resolve) => (answer = resolve)));
    await Promise.resolve();
    expect(happened).toEqual(["busy"]);
    answer();
    await sent;
    expect(happened).toEqual(["busy", "idle", "closed"]);
  });

  it("sends once for two taps", async () => {
    const { happened, question } = asked();
    let sent = 0;
    const send = async () => void sent++;
    await Promise.all([sendYes(question, send), sendYes(question, send)]);
    expect(sent).toBe(1);
    expect(happened).toEqual(["busy", "idle", "closed"]);
  });

  it("keeps it at a refusal, which is not told twice, and sends again at the next yes", async () => {
    const said: unknown[] = [];
    const refused = new Error("refused");
    for (const send of [
      () => Promise.reject(refused),
      async () => REFUSED,
      () => Promise.reject(refused).catch(refusedBy((error) => said.push(error))),
    ]) {
      const { happened, question } = asked();
      await sendYes(question, send);
      expect(happened).toEqual(["busy", "idle"]);
      await sendYes(question, async () => {});
      expect(happened).toEqual(["busy", "idle", "busy", "idle", "closed"]);
    }
    expect(said).toEqual([refused]);
  });
});
