import { onlineManager } from "@tanstack/react-query";
import { type RefreshTokenStore, social } from "@tokuly/api";
import { sendMayPass } from "@tokuly/core/chat";
import { apiWith } from "../api";
import { errorMessage } from "../errors";

// What expo's fetch rejects with on Android when nothing answers.
jest.mock("expo/fetch", () => ({
  fetch: async () => {
    throw new Error("fetch failed: java.net.ConnectException: Failed to connect to localhost");
  },
}));

const store: RefreshTokenStore = {
  get: async () => null,
  set: async () => {},
  clear: async () => {},
};

describe("a request that got no answer", () => {
  afterEach(() => onlineManager.setOnline(true));
  const failed = () =>
    apiWith(store)
      .service(social.FriendService)
      .listFriends({})
      .then(
        () => undefined,
        (error: unknown) => error,
      );

  it("says that the phone is offline when it is", async () => {
    onlineManager.setOnline(false);
    expect(errorMessage(await failed())).toBe("オフラインだよ");
  });

  it("says to check the connection otherwise", async () => {
    expect(errorMessage(await failed())).toMatch(/通信|電波|接続/);
  });

  it("is one a chat message waits after", async () => {
    expect(sendMayPass(await failed())).toBe(true);
  });
});
