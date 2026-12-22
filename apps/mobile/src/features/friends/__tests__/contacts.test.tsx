import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity, social } from "@tokuly/api";
import { contactsKey } from "@tokuly/core/friends";
import { Share } from "react-native";
import { answerConfirm, pendingConfirms, resetConfirms } from "#/components/confirm";
import { currentAccount } from "#/features/session/account";
import { testQueryClient } from "#/testing/query";
import {
  forgetContactsOwed,
  searchContacts,
  setContactsAgreed,
  withdrawContacts,
} from "../contacts";
import { ContactsCard } from "../contacts-card";

/** The phone: its address book, and whether the system lets the app read it. */
let mockEmails: string[] = [];
let mockAccess: "granted" | "ask" = "ask";
const mockRead = jest.fn(async () => mockEmails);
jest.mock("#/platform/contacts", () => ({
  contactsState: async () => mockAccess,
  requestContacts: async () => {
    mockAccess = "granted";
    return mockAccess;
  },
  readContactEmails: () => mockRead(),
}));
jest.mock("expo-crypto", () => ({
  CryptoDigestAlgorithm: { SHA256: "SHA-256" },
  digestStringAsync: async (_: string, text: string) =>
    require("node:crypto").createHash("sha256").update(text).digest("hex"),
}));
jest.mock("#/platform/secure-storage", () => {
  const kept = new Map<string, string>();
  return {
    __kept: kept,
    readSecureNow: (key: string) => kept.get(key) ?? null,
    writeSecure: async (key: string, value: string | null) => {
      if (value === null) kept.delete(key);
      else kept.set(key, value);
    },
  };
});
const mockSecure: Map<string, string> = jest.requireMock("#/platform/secure-storage").__kept;

/** The accounts on the phone: `mockActive` is the one in use; each has its own server. */
let mockActive = "me";
const mockSent: { as: string; hashes: string[] }[] = [];
const mockHana = () =>
  create(social.ContactMatchSchema, {
    contactHash: "x",
    user: { id: "u-hana", handle: "hana", displayName: "はな" },
    relationship: identity.Relationship.NONE,
  });
let mockBeforeAnswer: () => void = () => {};
/** Who had the server forget its matches, and whether the server can be reached. */
const mockForgot: string[] = [];
let mockOnline = true;
const mockApi = (as: string) => ({
  service: () => ({
    matchContacts: async (request: { contactHashes: string[] }) => {
      mockSent.push({ as, hashes: request.contactHashes });
      mockBeforeAnswer();
      return create(social.MatchContactsResponseSchema, { matches: [mockHana()] });
    },
    forgetContactMatches: async () => {
      if (!mockOnline) throw new Error("offline");
      mockForgot.push(as);
      return create(social.ForgetContactMatchesResponseSchema, { removed: 1 });
    },
    getMyInvite: async () => ({ invite: { url: "https://tokuly.example/invite/abc" } }),
  }),
});
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ userId: mockActive, sessionId: mockActive, api: mockApi(mockActive) }),
  isActive: (account: { userId: string }) => account.userId === mockActive,
}));
jest.mock("#/lib/api", () => ({ api: () => mockApi(mockActive) }));
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ user: { id: mockActive, handle: mockActive } }),
}));
jest.mock("../relation", () => ({ FriendButton: () => null }));
jest.mock("#/lib/realtime", () => ({ realtime: { on: () => () => {} } }));

const sha = (text: string) =>
  require("node:crypto").createHash("sha256").update(text).digest("hex");

beforeEach(() => {
  mockEmails = ["Hana@Example.org", "090-1234-5678", "sora@example.org"];
  mockAccess = "ask";
  mockActive = "me";
  mockSent.length = 0;
  mockForgot.length = 0;
  mockOnline = true;
  mockSecure.clear();
  mockRead.mockClear();
  mockBeforeAnswer = () => {};
  resetConfirms();
});

async function card() {
  const client = testQueryClient();
  await render(
    <QueryClientProvider client={client}>
      <ContactsCard />
    </QueryClientProvider>,
  );
}

describe("friends from the phone's contacts", () => {
  it("reads and sends nothing before the person agrees", async () => {
    await card();
    await fireEvent.press(screen.getByTestId("contacts-search"));
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    // Our explanation is up; the system was not asked and the address book not read.
    expect(mockAccess).toBe("ask");
    await answerConfirm(false);
    await waitFor(() => expect(pendingConfirms()).toHaveLength(0));
    expect(mockRead).not.toHaveBeenCalled();
    expect(mockSent).toEqual([]);
    expect(mockSecure.has(contactsKey("me"))).toBe(false);
  });

  it("sends the hashes of the email addresses only, and lists who was found", async () => {
    await card();
    await fireEvent.press(screen.getByTestId("contacts-search"));
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    await answerConfirm(true);
    expect(await screen.findByTestId("contact-match-hana")).toBeTruthy();
    expect(mockSent).toEqual([
      { as: "me", hashes: [sha("hana@example.org"), sha("sora@example.org")] },
    ]);
    expect(mockSecure.get(contactsKey("me"))).toBe("1");

    // Sora is not on Tokuly: the invite link goes out through the system's share sheet.
    const share = jest
      .spyOn(Share, "share")
      .mockResolvedValue({ action: "sharedAction", activityType: undefined });
    await waitFor(() =>
      expect(screen.getByTestId("contacts-invite").props.accessibilityState?.disabled).toBeFalsy(),
    );
    await fireEvent.press(screen.getByTestId("contacts-invite"));
    expect(share).toHaveBeenCalledWith({
      message: expect.stringContaining("https://tokuly.example/invite/abc"),
    });
  });

  it("asks a second account on a phone that already allows contacts", async () => {
    mockAccess = "granted";
    mockActive = "other";
    await card();
    await fireEvent.press(screen.getByTestId("contacts-search"));
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    expect(mockRead).not.toHaveBeenCalled();
    await answerConfirm(true);
    await screen.findByTestId("contact-match-hana");
    expect(mockSent[0]?.as).toBe("other");
  });

  it("does not ask again once agreed, and asks again after the choice was taken back", async () => {
    mockAccess = "granted";
    setContactsAgreed("me", true);
    await card();
    await fireEvent.press(screen.getByTestId("contacts-search"));
    await screen.findByTestId("contact-match-hana");
    expect(pendingConfirms()).toHaveLength(0);

    setContactsAgreed("me", false);
    expect(mockSecure.has(contactsKey("me"))).toBe(false);
    await fireEvent.press(screen.getByTestId("contacts-search"));
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    expect(mockSent).toHaveLength(1);
  });
});

describe("taking the agreement back", () => {
  it("has the server forget who was found", async () => {
    setContactsAgreed("me", true);
    await withdrawContacts("me");
    expect(mockForgot).toEqual(["me"]);
    expect(mockSecure.has(contactsKey("me"))).toBe(false);
  });

  it("stays owed without a connection, and reaches the server later", async () => {
    setContactsAgreed("me", true);
    mockOnline = false;
    await withdrawContacts("me");
    expect(mockForgot).toEqual([]);
    expect(mockSecure.get(contactsKey("me"))).toBe("forget");

    // Another account in use is not the one that owes it.
    mockOnline = true;
    mockActive = "other";
    await forgetContactsOwed("me");
    expect(mockForgot).toEqual([]);

    mockActive = "me";
    await forgetContactsOwed("me");
    expect(mockForgot).toEqual(["me"]);
    expect(mockSecure.has(contactsKey("me"))).toBe(false);
    await forgetContactsOwed("me");
    expect(mockForgot).toEqual(["me"]);
  });
});

describe("an account that takes over while the address book is read", () => {
  it("gets nothing sent in its name, and sees nothing of the answer", async () => {
    mockAccess = "granted";
    mockRead.mockImplementationOnce(async () => {
      mockActive = "other";
      return mockEmails;
    });
    await expect(searchContacts(currentAccount())).resolves.toBeUndefined();
    expect(mockSent).toEqual([]);
  });

  it("does not see the matches of the account that searched", async () => {
    mockAccess = "granted";
    mockBeforeAnswer = () => {
      mockActive = "other";
    };
    await expect(searchContacts(currentAccount())).resolves.toBeUndefined();
    expect(mockSent.map((sent) => sent.as)).toEqual(["me"]);
  });
});
