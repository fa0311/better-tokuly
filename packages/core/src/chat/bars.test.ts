import { chat, create } from "@tokuly/api";
import { expect, it } from "vitest";
import { callToJoin, povWaiting } from "./bars";

it("a call is joined from a talk by who may and is not in it", () => {
  const { ACCEPTED, PENDING } = chat.RequestState;
  const talk = (requestState: chat.RequestState) =>
    create(chat.ConversationSchema, { id: "c1", viewer: { requestState } });
  const call = create(chat.CallSchema, { id: "call1" });
  expect(callToJoin(talk(ACCEPTED), call, undefined)).toBe(call);
  expect(callToJoin(talk(ACCEPTED), call, "another")).toBe(call);
  expect(callToJoin(talk(ACCEPTED), call, "call1")).toBeUndefined();
  expect(callToJoin(talk(PENDING), call, undefined)).toBeUndefined();
  expect(callToJoin(talk(ACCEPTED), undefined, undefined)).toBeUndefined();
});

it("a request for a POV waits until it is answered or its time is over", () => {
  const request = (answeredBy: string[] = []) =>
    create(chat.PovRequestSchema, { id: "r1", expiresAt: { seconds: 100n }, answeredBy });
  expect(povWaiting(request(), "me", 99_999)?.id).toBe("r1");
  expect(povWaiting(request(["ren"]), "me", 0)?.id).toBe("r1");
  expect(povWaiting(request(["me"]), "me", 0)).toBeUndefined();
  expect(povWaiting(request(), "me", 100_000)).toBeUndefined();
  expect(povWaiting(undefined, "me", 0)).toBeUndefined();
});
