import { QueryClient } from "@tanstack/query-core";
import { chat, create } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { type CallDoorway, type CallWanted, callDoor } from "./call-door";

const CREDENTIALS = { url: "ws://", token: "t", room: "r" };

function setup(wanted: CallWanted, change: Partial<CallDoorway> = {}) {
  const answer = (id: string) => ({
    call: create(chat.CallSchema, { id, conversationId: "c1", state: chat.CallState.ACTIVE }),
    credentials: CREDENTIALS,
  });
  const service = {
    startCall: vi.fn(async () => answer("made")),
    joinCall: vi.fn(async ({ callId }: { callId: string }) => answer(callId)),
    leaveCall: vi.fn(async () => ({})),
    getCall: vi.fn(async () => answer("made")),
  };
  const at = {
    queryClient: new QueryClient(),
    service: service as unknown as CallDoorway["service"],
    onCall: vi.fn(),
    microphone: vi.fn(async () => true),
    camera: false,
    onTaken: vi.fn(),
    onOver: vi.fn(),
    onFailed: vi.fn(),
    ...change,
  };
  return { door: callDoor(wanted, at), service, at };
}

const NEW = { conversationId: "c1", video: false };

describe("the door of a call", () => {
  it("starts one, and enters the same one again after a lost connection, asking once", async () => {
    const { door, service, at } = setup(NEW);
    expect(await door.enter()).toMatchObject({ id: "made", credentials: { canPublish: true } });
    expect(door.opensMicrophone()).toBe(true);
    await door.enter();
    expect(service.startCall).toHaveBeenCalledTimes(1);
    expect(service.joinCall).toHaveBeenCalledWith({ callId: "made" });
    expect(at.microphone).toHaveBeenCalledTimes(1);
    expect(at.onTaken).toHaveBeenCalledTimes(1);
  });

  it("goes on without the microphone where it is refused", async () => {
    const { door } = setup({ ...NEW, id: "c9" }, { microphone: async () => false });
    expect(await door.enter()).toMatchObject({ id: "c9", call: { startedByMe: false } });
    expect(door.opensMicrophone()).toBe(false);
  });

  it("rings nobody when they hung up during the question", async () => {
    let answer = (_yes: boolean) => {};
    const microphone = () => new Promise<boolean>((resolve) => (answer = resolve));
    const { door, service } = setup(NEW, { microphone });
    const entering = door.enter();
    await door.leave();
    answer(true);
    expect(await entering).toBeNull();
    expect(service.startCall).not.toHaveBeenCalled();
  });

  it("takes back a call that was made after they hung up", async () => {
    const { door, service } = setup(NEW);
    service.startCall.mockImplementationOnce(async () => {
      await door.leave();
      return { call: create(chat.CallSchema, { id: "late" }), credentials: CREDENTIALS };
    });
    expect(await door.enter()).toBeNull();
    expect(service.leaveCall).toHaveBeenCalledWith({ callId: "late" });
  });

  it("leaves no ghost in a call it could not connect to", async () => {
    const { door, service, at } = setup(NEW);
    await door.enter();
    door.failed(new Error("no LiveKit"));
    expect(service.leaveCall).toHaveBeenCalledWith({ callId: "made" });
    expect(at.onFailed).toHaveBeenCalled();
  });

  it("says that it is over unless the way back said so, and leaves one it lost", async () => {
    const { door, service, at } = setup({ ...NEW, id: "c9" });
    door.over?.("ended", true);
    expect(at.onOver).not.toHaveBeenCalled();
    expect(service.leaveCall).not.toHaveBeenCalled();
    door.over?.("lost", false);
    expect(at.onOver).toHaveBeenCalledTimes(1);
    expect(service.leaveCall).toHaveBeenCalledWith({ callId: "c9" });
  });
});
