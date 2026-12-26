import { toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, geo, identity } from "@tokuly/api";
import { api, resetApi } from "#/lib/api";
import { leaveSharing, sendFix, useSharing } from "../sharing";

/** The server, at the edge: records each call and who made it. */
const calls: string[] = [];
let refuse = false;
let acceptedCount = 1;
async function mockServer(input: string, init: { headers: Headers }): Promise<Response> {
  const method = new URL(input).pathname.split("/").pop() ?? "";
  calls.push(`${method} as ${new Headers(init.headers).get("authorization")}`);
  if (refuse) return new Response(null, { status: 503 });
  const body =
    method === "ReportLocations"
      ? toBinary(
          geo.ReportLocationsResponseSchema,
          create(geo.ReportLocationsResponseSchema, { acceptedCount }),
        )
      : new Uint8Array();
  return new Response(body as BodyInit, {
    status: 200,
    headers: { "content-type": "application/proto" },
  });
}
jest.mock("expo/fetch", () => ({
  fetch: (input: string, init: { headers: Headers }) => mockServer(input, init),
}));

const mockSendLocation = jest.fn(async (): Promise<string> => "failed");
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ sendLocation: mockSendLocation }),
}));

/** The battery is read before each fix is sent: the moment a switch or a stop can slip in. */
let releaseBattery: () => void = () => undefined;
jest.mock("expo-battery", () => ({
  BatteryState: { CHARGING: 2, FULL: 3 },
  getBatteryLevelAsync: () =>
    new Promise<number>((resolve) => {
      releaseBattery = () => resolve(0.5);
    }),
  getBatteryStateAsync: async () => 1,
}));

const signedInAs = (user: string) =>
  create(identity.AuthResponseSchema, {
    accessToken: `access-${user}`,
    refreshToken: `rt-${user}`,
    accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
    sessionId: `s-${user}`,
    me: { user: { id: user, handle: user } },
  });

const FIX = {
  lat: 35.66,
  lng: 139.7,
  accuracyMeters: 10,
  speedMps: 0,
  headingDegrees: null,
  recordedAt: Date.now(),
};

const sharingAs = (userId: string) =>
  useSharing.setState({
    userId,
    loaded: true,
    choice: "on",
    leaving: false,
    stopOwed: false,
    access: { servicesEnabled: true, foreground: "granted", background: false, approximate: false },
    delivery: { acceptedAt: null, at: null, missed: 0 },
  });

/** Lets the pending awaits run. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(async () => {
  calls.length = 0;
  refuse = false;
  acceptedCount = 1;
  mockSendLocation.mockImplementation(async () => "failed");
  resetApi();
  await api().session.adopt(signedInAs("alice"));
  sharingAs("alice");
});

describe("sendFix", () => {
  it("sends a fix as the account that shares", async () => {
    const sending = sendFix(FIX, "alice");
    releaseBattery();
    await sending;
    expect(calls).toEqual(["ReportLocations as Bearer access-alice"]);
  });

  it("counts a position as delivered only when the server took it", async () => {
    refuse = true;
    const failing = sendFix(FIX, "alice");
    releaseBattery();
    expect(await failing).toBe(false);
    expect(useSharing.getState().delivery).toEqual({ acceptedAt: null, at: null, missed: 1 });
    refuse = false;
    const sending = sendFix(FIX, "alice");
    releaseBattery();
    expect(await sending).toBe(true);
    expect(useSharing.getState().delivery).toMatchObject({ missed: 0 });
    expect(useSharing.getState().delivery.acceptedAt).not.toBeNull();
  });

  it("does not call a position delivered that the server answered without taking", async () => {
    acceptedCount = 0;
    const sending = sendFix(FIX, "alice");
    releaseBattery();
    // Nothing was taken yet: the next report goes soon.
    expect(await sending).toBe(false);
    expect(useSharing.getState().delivery).toEqual({ acceptedAt: null, at: null, missed: 0 });
  });

  describe("while the realtime connection has it", () => {
    /** The fix is with the realtime connection; `answer` says what became of it. */
    async function onItsWay() {
      let answer: (outcome: string) => void = () => undefined;
      mockSendLocation.mockImplementation(
        () =>
          new Promise<string>((resolve) => {
            answer = resolve;
          }),
      );
      const sending = sendFix(FIX, "alice");
      releaseBattery();
      await settle();
      expect(mockSendLocation).toHaveBeenCalled();
      return { sending, answer: (outcome: string) => answer(outcome) };
    }

    it.each([
      ["sharing was stopped", () => useSharing.setState({ choice: "off" })],
      ["the account is leaving", () => useSharing.setState({ leaving: true })],
      [
        "the OS took the permission back",
        () =>
          useSharing.setState({
            access: {
              servicesEnabled: true,
              foreground: "denied",
              background: false,
              approximate: false,
            },
          }),
      ],
      ["another account took over", () => resetApi()],
    ])("is not sent the other way once %s", async (_, end) => {
      const { sending, answer } = await onItsWay();
      end();
      answer("failed");
      expect(await sending).toBeNull();
      expect(calls).toEqual([]);
      expect(useSharing.getState().delivery).toEqual({ acceptedAt: null, at: null, missed: 0 });
    });

    it("is not sent the other way when the app was suspended meanwhile", async () => {
      const { sending, answer } = await onItsWay();
      const clock = jest.spyOn(Date, "now").mockReturnValue(Date.now() + 3_600_000);
      try {
        answer("failed");
        expect(await sending).toBe(false);
      } finally {
        clock.mockRestore();
      }
      expect(calls).toEqual([]);
    });

    it("is not repeated when the server cannot use it, nor when it took it", async () => {
      const refused = await onItsWay();
      refused.answer("refused");
      expect(await refused.sending).toBe(false);
      const taken = await onItsWay();
      taken.answer("accepted");
      expect(await taken.sending).toBe(true);
      expect(calls).toEqual([]);
    });
  });

  it("never sends a fix taken before a switch as the next account", async () => {
    const sending = sendFix(FIX, "alice");
    // The switch: a new API for bob, who shares too.
    resetApi();
    await api().session.adopt(signedInAs("bob"));
    sharingAs("bob");
    releaseBattery();
    await sending;
    expect(calls).toEqual([]);
  });

  it("sends nothing for an account after it stopped on leaving", async () => {
    const sending = sendFix(FIX, "alice");
    const leaving = leaveSharing({ sessionId: "s-alice", userId: "alice", api: api() });
    releaseBattery();
    await Promise.all([sending, leaving]);
    await settle();
    expect(calls).toEqual(["StopSharing as Bearer access-alice"]);
    // A fix the watcher hands over afterwards goes nowhere either.
    await sendFix({ ...FIX, recordedAt: FIX.recordedAt + 1000 }, "alice");
    expect(calls).toEqual(["StopSharing as Bearer access-alice"]);
  });
});
