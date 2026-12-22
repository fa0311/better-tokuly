import { create } from "@bufbuild/protobuf";
import { live } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  boundedNumber,
  decodeOverlayDraft,
  encodeOverlayDraft,
  OVERLAY_KINDS,
  overlayCss,
  overlayKindKey,
  overlaySettings,
} from "./overlays";

const overlay = (kind: live.OverlayKind, settings?: live.OverlaySettings) =>
  create(live.OverlaySchema, { id: "o", kind, settings });

describe("overlay settings", () => {
  it("start from the defaults of their kind", () => {
    expect(overlaySettings(overlay(live.OverlayKind.CHAT_BOX)).widget.case).toBe("chatBox");
    expect(overlaySettings(overlay(live.OverlayKind.ALERT_BOX)).widget.case).toBe("alertBox");
    expect(overlaySettings(overlay(live.OverlayKind.POLL)).widget.case).toBe("poll");
    const goal = overlaySettings(overlay(live.OverlayKind.GOAL)).widget;
    expect(goal.case === "goal" && [goal.value.kind, goal.value.target]).toEqual([
      live.GoalKind.COINS,
      1000n,
    ]);
  });

  it("keep what is stored", () => {
    const stored = create(live.OverlaySettingsSchema, {
      widget: { case: "goal", value: create(live.GoalSettingsSchema, { target: 5n }) },
    });
    expect(overlaySettings(overlay(live.OverlayKind.GOAL, stored))).toBe(stored);
  });
});

describe("overlay kinds", () => {
  it("name every kind, and read an unknown one as a chat box", () => {
    expect(OVERLAY_KINDS.map((entry) => overlayKindKey(entry.kind))).toEqual([
      "chatBox",
      "alertBox",
      "goal",
      "poll",
    ]);
    expect(overlayKindKey(live.OverlayKind.UNSPECIFIED)).toBe("chatBox");
  });
});

describe("bounded numbers", () => {
  it("stay within their range and read garbage as 0", () => {
    expect(boundedNumber("12", 1, 50)).toBe(12);
    expect(boundedNumber("99", 1, 50)).toBe(50);
    expect(boundedNumber("-3", 0, 600)).toBe(0);
    expect(boundedNumber("abc", 2, 30)).toBe(0);
  });
});

describe("the CSS of a preview", () => {
  it("is the style and then the streamer's own", () => {
    const own = ".chat-message-text { color: #fff } @keyframes in { from { opacity: 0 } }";
    expect(overlayCss(".a {}", own)).toBe(`.a {}\n${own}`);
  });

  // The same list as the server's test of `validate_css`.
  it.each([
    "@import url(https://evil.example/x.css);",
    "@IMPORT 'https://evil.example/x.css';",
    ".chat-body { background: url(https://evil.example/pixel.png); }",
    ".chat-body { background: URL( 'https://evil.example/pixel.png' ); }",
    ".chat-body { background: image-set('https://evil.example/a.png' 1x); }",
    ".a { background: \\75rl(https://evil.example/x); }",
    "@font-face { font-family: x; src: local(x); }",
    ".a { behavior: expression(alert(1)); }",
    "x {} </STYLE><script>",
  ])("leaves out what the server would refuse: %s", (own) => {
    expect(overlayCss(".a {}", own)).toBe(".a {}");
  });
});

describe("the draft handed to the preview page", () => {
  it("arrives as it was sent", () => {
    const settings = overlaySettings(overlay(live.OverlayKind.GOAL));
    const draft = {
      presetCss: ".goal { color: red }",
      customCss: ".a { content: '</style> \u2028\u2029 \\\" `' }",
      settings,
    };
    expect(decodeOverlayDraft(encodeOverlayDraft(draft))).toEqual(draft);
  });

  it("is nothing when there is none to read", () => {
    for (const given of [undefined, 3, "", "{}", '{"customCss":"","settings":"nonsense"}'])
      expect(decodeOverlayDraft(given)).toBeNull();
  });
});
