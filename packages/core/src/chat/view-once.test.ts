import { Code, ConnectError, chat, create, type MessageInitShape } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { make } from "../testing/make";
import { account } from "../testing/person";
import { abilitiesOf } from "./model";
import { draftsOf, mayShowOnce, OnceViews, onceStatus } from "./view-once";

const { ViewOnceState: State } = chat;
const message = (sender: string, state: chat.ViewOnceState, openedByIds: string[] = []) =>
  create(chat.MessageSchema, {
    id: "m",
    kind: chat.MessageKind.VIEW_ONCE,
    sender: account(sender),
    viewOnce: { state, openedByIds },
  });

describe("what a card says", () => {
  it("tells who it was sent to whether they can open it", () => {
    expect(onceStatus(message("aoi", State.PROCESSING), "me")).toBe("processing");
    expect(onceStatus(message("aoi", State.READY), "me")).toBe("ready");
    expect(onceStatus(message("aoi", State.READY, ["ren"]), "me")).toBe("ready");
    expect(onceStatus(message("aoi", State.READY, ["ren", "me"]), "me")).toBe("opened");
    expect(onceStatus(message("aoi", State.OVER, ["me"]), "me")).toBe("opened");
    expect(onceStatus(message("aoi", State.OVER, ["ren"]), "me")).toBe("over");
    expect(onceStatus(message("aoi", State.FAILED), "me")).toBe("failed");
  });

  it("tells who sent it whether it was seen, and never offers it to them", () => {
    expect(onceStatus(message("me", State.PROCESSING), "me")).toBe("processing");
    expect(onceStatus(message("me", State.READY), "me")).toBe("sent");
    expect(onceStatus(message("me", State.READY, ["aoi"]), "me")).toBe("seen");
    expect(onceStatus(message("me", State.OVER, ["aoi"]), "me")).toBe("seen");
    expect(onceStatus(message("me", State.OVER), "me")).toBe("over");
  });

  it("is still open to a view that never reached the screen", () => {
    expect(onceStatus(message("aoi", State.READY, ["me"]), "me", true)).toBe("ready");
    expect(onceStatus(message("aoi", State.OVER, ["me"]), "me", true)).toBe("ready");
  });
});

describe("sending", () => {
  const talk = (extra: MessageInitShape<typeof chat.ConversationSchema> = {}) =>
    make(
      chat.ConversationSchema,
      {
        kind: chat.ConversationKind.DIRECT,
        members: [account("me"), account("aoi")],
        viewer: { requestMessagesLeft: -1 },
      },
      extra,
    );
  const photo = { kind: "image" } as const;
  const video = { kind: "video" } as const;

  it("is offered for photos and videos only, where somebody can open them", () => {
    expect(mayShowOnce(talk(), "me", [photo, video])).toBe(true);
    expect(mayShowOnce(talk({ kind: chat.ConversationKind.GROUP }), "me", [photo])).toBe(true);
    expect(mayShowOnce(talk(), "me", [])).toBe(false);
    expect(mayShowOnce(talk(), "me", [photo, { kind: "file" }])).toBe(false);
    expect(mayShowOnce(talk({ kind: chat.ConversationKind.SECRET }), "me", [photo])).toBe(false);
    expect(mayShowOnce(talk({ viewer: { requestMessagesLeft: 2 } }), "me", [photo])).toBe(false);
    expect(
      mayShowOnce(
        talk({ members: [account("me"), account("tokuly", "tokuly", { bot: true })] }),
        "me",
        [photo],
      ),
    ).toBe(false);
  });

  it("makes a message of each file, and an ordinary one of the text", () => {
    expect(draftsOf("ねえ", ["a", "b"], false)).toEqual([{ text: "ねえ", files: ["a", "b"] }]);
    expect(draftsOf("ねえ", ["a", "b"], true)).toEqual([
      { text: "", files: ["a"], viewOnce: true },
      { text: "", files: ["b"], viewOnce: true },
      { text: "ねえ", files: [] },
    ]);
    expect(draftsOf("", ["a"], true)).toEqual([{ text: "", files: ["a"], viewOnce: true }]);
  });

  it("can be answered and taken back, not forwarded, pinned or edited", () => {
    const can = abilitiesOf(message("me", State.READY), {
      myId: "me",
      role: undefined,
      writable: true,
      open: true,
      accepted: true,
      editWindowSeconds: 1e12,
    });
    expect(can).toMatchObject({ reply: true, react: true, delete: true });
    expect(can).toMatchObject({ forward: false, pin: false, edit: false, copy: false });
  });
});

describe("a view", () => {
  const refused = (reason: string) =>
    new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": reason });

  it("keeps its ID until it was on the screen", async () => {
    let made = 0;
    const views = new OnceViews(() => `view-${++made}`);
    const asked: string[] = [];
    const lost = async (viewId: string) => {
      asked.push(viewId);
      throw new TypeError("network");
    };
    await expect(views.open("m", lost)).rejects.toThrow("network");
    expect(views.underWay("m")).toBe(true);
    await views.open("m", async (viewId) => asked.push(viewId));
    expect(asked).toEqual(["view-1", "view-1"]);
    const heard: boolean[] = [];
    const stop = views.subscribe(() => heard.push(views.underWay("m")));
    views.shown("m");
    expect(heard).toEqual([false]);
    stop();
  });

  it("is over when the server says so, and only then", async () => {
    const views = new OnceViews(() => "view");
    const fail = (reason: string) => views.open("m", () => Promise.reject(refused(reason)));
    await expect(fail("ASSET_NOT_READY")).rejects.toThrow();
    expect(views.underWay("m")).toBe(true);
    await expect(fail("VIEW_ONCE_OPENED")).rejects.toThrow();
    expect(views.underWay("m")).toBe(false);
  });
});
