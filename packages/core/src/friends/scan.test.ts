import { describe, expect, it } from "vitest";
import { scannedFriendPath } from "./scan";

const ORIGIN = "https://tokuly.example";

describe("a scanned code", () => {
  it("opens an invite or a profile of this instance", () => {
    expect(scannedFriendPath("https://tokuly.example/invite/abc123", ORIGIN)).toBe(
      "/invite/abc123",
    );
    expect(scannedFriendPath(" https://tokuly.example/u/aoi?from=qr ", ORIGIN)).toBe("/u/aoi");
    expect(scannedFriendPath("tokuly://invite/abc123", ORIGIN)).toBe("/invite/abc123");
    expect(scannedFriendPath("tokuly://u/aoi", ORIGIN)).toBe("/u/aoi");
    expect(scannedFriendPath("https://tokuly.example/join/group/Ab12Cd34Ef56Gh78", ORIGIN)).toBe(
      "/join/group/Ab12Cd34Ef56Gh78",
    );
    expect(scannedFriendPath("https://tokuly.example/join/room/Ab12Cd34Ef56Gh78", ORIGIN)).toBe(
      "/join/room/Ab12Cd34Ef56Gh78",
    );
  });

  it("refuses another site, another page and what is no address", () => {
    expect(scannedFriendPath("https://evil.example/invite/abc123", ORIGIN)).toBeNull();
    expect(scannedFriendPath("https://tokuly.example.evil.example/u/aoi", ORIGIN)).toBeNull();
    expect(scannedFriendPath("https://tokuly.example/settings/account", ORIGIN)).toBeNull();
    expect(scannedFriendPath("https://tokuly.example/join/party/abc123", ORIGIN)).toBeNull();
    expect(scannedFriendPath("https://tokuly.example/invite/a/../../settings", ORIGIN)).toBeNull();
    expect(scannedFriendPath("tokuly://settings/account", ORIGIN)).toBeNull();
    expect(scannedFriendPath("javascript:alert(1)", ORIGIN)).toBeNull();
    expect(scannedFriendPath("WIFI:S:cafe;T:WPA;P:secret;;", ORIGIN)).toBeNull();
    expect(scannedFriendPath("abc123", ORIGIN)).toBeNull();
    expect(scannedFriendPath("", ORIGIN)).toBeNull();
  });
});
