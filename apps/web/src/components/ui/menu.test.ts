import { describe, expect, it } from "vitest";
import { menuActionKeys } from "./menu";

const action = (label: string, id?: string) => ({ label, id, onSelect() {} });

describe("menuActionKeys", () => {
  it("keeps actions apart whose labels are empty or equal", () => {
    const keys = menuActionKeys([action(""), action(""), action("削除"), action("削除")]);
    expect(new Set(keys).size).toBe(4);
  });

  it("keeps a labelled action's key when another is added before it", () => {
    const [, remove] = menuActionKeys([action("ピン留め"), action("削除")]);
    expect(menuActionKeys([action("削除")])).toEqual([remove]);
  });

  it("uses the id where one is given, whatever the label reads", () => {
    expect(menuActionKeys([action("ミュート", "mute")])).toEqual(
      menuActionKeys([action("ミュート解除", "mute")]),
    );
  });
});
