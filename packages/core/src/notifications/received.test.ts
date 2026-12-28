import { create, notify } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { entryReceived } from "./received";

describe("an entry that arrives", () => {
  const event = create(notify.NotificationReceivedSchema, {
    notification: { id: "n1", title: "ともだちリクエスト！", body: "" },
    title: { ja: "ともだちリクエスト！", en: "Friend request!" },
    body: { ja: "", en: "" },
  });

  it("says its words in the language of the app, whatever the account's is", () => {
    expect(entryReceived(event, "en-US")).toMatchObject({ id: "n1", title: "Friend request!" });
    expect(entryReceived(event, "ja")?.title).toBe("ともだちリクエスト！");
  });

  it("is nothing without one", () => {
    expect(entryReceived(create(notify.NotificationReceivedSchema), "en")).toBeUndefined();
  });
});
