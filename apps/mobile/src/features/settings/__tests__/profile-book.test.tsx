import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, identity, type MessageInitShape } from "@tokuly/api";
import { audiencesOf } from "@tokuly/core/profile";
import { usePreventRemove } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ProfileBook } from "#/features/profile/profile-book";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api, profileClient } from "#/lib/api";
import { reasonText } from "#/lib/errors";
import { testQueryClient } from "#/testing/query";
import { ProfileBookScreen } from "../profile-book/profile-book-screen";

jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  usePreventRemove: jest.fn(),
}));
jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: () => true,
  ensureActive: () => {},
  AccountChanged: class AccountChanged extends Error {},
}));
jest.mock("expo-image-picker", () => ({}));
jest.mock("expo-image-manipulator", () => ({}));

const { UNSPECIFIED, PUBLIC, FRIENDS, PRIVATE } = common.Visibility;

const extrasOf = (
  value: Exclude<MessageInitShape<typeof identity.ProfileExtrasSchema>, identity.ProfileExtras>,
) => create(identity.ProfileExtrasSchema, { visibility: audiencesOf(undefined), ...value });

const meOf = (extras: identity.ProfileExtras) =>
  create(identity.MeSchema, { user: { id: "u1", handle: "aoi" }, extras });

const refused = (reason: string) =>
  new ConnectError(reason, Code.InvalidArgument, { "x-tokuly-error": reason });

/** The account as the server has it: a save changes it, `getMe` answers it. */
async function open(
  stored: identity.ProfileExtras,
  {
    remembered = stored,
    refusal,
    pinned = () => Promise.resolve(),
  }: { remembered?: typeof stored; refusal?: string; pinned?: () => Promise<void> } = {},
) {
  const server = { extras: stored };
  const pins: string[] = [];
  const saves: identity.UpdateProfileExtrasRequest[] = [];
  const setMe = (me: identity.Me) =>
    useSessionStore.setState({ state: { status: "signedIn", sessionId: "s1", me } as never });
  const service = {
    getMe: async () => ({ me: meOf(server.extras) }),
    listCircles: async () => ({ circles: [] }),
    pinSong: async ({ track }: identity.PinSongRequest) => {
      pins.push(track);
      await pinned();
      return {};
    },
    updateProfileExtras: async (request: identity.UpdateProfileExtrasRequest) => {
      saves.push(request);
      if (refusal) throw refused(refusal);
      return { extras: server.extras };
    },
  };
  const object = { service: () => service, session: { updateMe: setMe } };
  jest.mocked(api).mockReturnValue(object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: object as never });
  jest.mocked(profileClient).mockReturnValue({
    listProfilePrompts: async () => ({
      prompts: [
        { id: "p1", emoji: "🍜", question: { ja: "好きな食べもの", en: "Favourite food" } },
      ],
    }),
    suggestProfileTags: async () => ({ suggestions: [{ name: "ramen", count: 3 }] }),
  } as never);
  setMe(meOf(remembered));
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ProfileBookScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("book-mbti");
  return { saves, pins, server, setMe };
}

describe("the profile book editor", () => {
  it("starts from what the server has, not from what this device remembers", async () => {
    await open(extrasOf({ mbti: "INFJ" }), { remembered: extrasOf({ mbti: "ENFP" }) });
    expect(screen.getByTestId("book-mbti").props.value).toBe("INFJ");
  });

  it("sends only the audience that was chosen; the server keeps the others", async () => {
    const { saves, server, setMe } = await open(extrasOf({ mbti: "INFJ" }));
    // Another device closes two parts while this draft is open, and this one hears of it.
    server.extras = extrasOf({
      visibility: { ...audiencesOf(undefined), pronouns: PRIVATE, tags: PRIVATE },
    });
    await act(async () => setMe(meOf(server.extras)));

    await fireEvent.press(screen.getByTestId("book-audience-mbti"));
    await fireEvent.press(await screen.findByTestId("book-audience-mbti-friends"));
    await fireEvent.press(screen.getByTestId("book-about-save"));
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]?.visibility).toMatchObject({
      mbti: FRIENDS,
      pronouns: UNSPECIFIED,
      tags: UNSPECIFIED,
      longBio: UNSPECIFIED,
    });
  });

  it("does not send what breaks a rule, and says so under the field", async () => {
    const { saves } = await open(extrasOf({}));
    await fireEvent.changeText(screen.getByTestId("book-mbti"), "ABCD");
    await fireEvent.press(screen.getByTestId("book-about-save"));
    expect(saves).toHaveLength(0);
    // The hint gave way to what is wrong.
    expect(screen.queryByText(/INFJ-T みたいに|Like ENFP or INFJ-T/)).toBeNull();
  });

  it("keeps the draft when the server refuses", async () => {
    const { saves } = await open(extrasOf({}), { refusal: "PRONOUNS_INVALID" });
    await fireEvent.changeText(screen.getByTestId("book-pronouns"), "they/them");
    await fireEvent.press(screen.getByTestId("book-about-save"));
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(screen.getByTestId("book-pronouns").props.value).toBe("they/them");
    expect(
      await screen.findByText(reasonText("PRONOUNS_INVALID", { namespace: "profileBook" }) ?? ""),
    ).toBeOnTheScreen();
  });

  it("sends one save for two presses, and starts from what was stored", async () => {
    const { saves, server } = await open(extrasOf({}));
    await fireEvent.changeText(screen.getByTestId("book-mbti"), "infj");
    server.extras = extrasOf({ mbti: "INFJ" });
    const save = screen.getByTestId("book-about-save");
    await act(async () => {
      void fireEvent.press(save);
      void fireEvent.press(save);
    });
    await waitFor(() => expect(screen.getByTestId("book-mbti").props.value).toBe("INFJ"));
    expect(saves).toHaveLength(1);
  });

  it("asks before leaving while any part is unsaved, and not over what was only opened", async () => {
    await open(
      extrasOf({
        mbti: "INFJ",
        qaCards: [{ id: "c1", question: { ja: "趣味は？" }, answer: "寝ること" }],
        oshi: [{ id: "o1", name: "みく", emoji: "🎤" }],
        tags: [{ category: identity.ProfileTagCategory.MUSIC, name: "ボカロ" }],
        links: [{ title: "ブログ", url: "https://example.com/" }],
      }),
    );
    // Whether the last word of the one guard is that it holds.
    const holds = () => jest.mocked(usePreventRemove).mock.lastCall?.[0];
    expect(holds()).toBe(false);
    await fireEvent.press(screen.getByTestId("book-tag-ボカロ"));
    expect(holds()).toBe(true);
    await fireEvent.changeText(screen.getByTestId("book-mbti"), "ENFP");
    // One part is as it was again, the other is not.
    await fireEvent.changeText(screen.getByTestId("book-mbti"), "INFJ");
    expect(holds()).toBe(true);
    await fireEvent.press(screen.getByTestId("book-tags-save"));
    await waitFor(() => expect(holds()).toBe(false));
    await fireEvent.changeText(screen.getByTestId("book-song-track"), "https://open.spotify.com/x");
    expect(holds()).toBe(true);
  });

  it("keeps a song's link that is typed while another one is pinned, or the song is taken out", async () => {
    let answer = () => {};
    const { pins } = await open(extrasOf({ pinnedSong: { title: "よるに", artist: "みお" } }), {
      pinned: () => new Promise((resolve) => (answer = resolve)),
    });
    const field = () => screen.getByTestId("book-song-track");
    await fireEvent.changeText(field(), "https://open.spotify.com/track/a");
    await fireEvent.press(screen.getByTestId("book-song-pin"));
    await waitFor(() => expect(pins).toHaveLength(1));
    await fireEvent.changeText(field(), "https://open.spotify.com/track/b");
    await act(async () => answer());
    await waitFor(() => expect(screen.getByTestId("book-song-clear")).toBeEnabled());
    expect(field().props.value).toBe("https://open.spotify.com/track/b");
    await fireEvent.press(screen.getByTestId("book-song-clear"));
    await waitFor(() => expect(pins).toHaveLength(2));
    await act(async () => answer());
    await waitFor(() => expect(screen.getByTestId("book-song-clear")).toBeEnabled());
    expect(field().props.value).toBe("https://open.spotify.com/track/b");
    await fireEvent.press(screen.getByTestId("book-song-pin"));
    await waitFor(() => expect(pins).toHaveLength(3));
    await act(async () => answer());
    await waitFor(() => expect(field().props.value).toBe(""));
  });

  it("adds a card for a classic question and moves it up", async () => {
    const { saves } = await open(
      extrasOf({ qaCards: [{ id: "c1", question: { ja: "趣味は？" }, answer: "寝ること" }] }),
    );
    await fireEvent.press(screen.getByTestId("book-card-pick"));
    await fireEvent.press(await screen.findByTestId("book-card-pick-p1"));
    await fireEvent.press(screen.getByTestId("book-card-add"));
    await fireEvent.press(screen.getByTestId("book-cards-save"));
    expect(saves).toHaveLength(0); // It has no answer yet.

    await fireEvent.changeText(screen.getByTestId("book-card-answer-1"), "ラーメン");
    await fireEvent.press(screen.getByTestId("book-card-up-1"));
    await fireEvent.press(screen.getByTestId("book-cards-save"));
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]?.qaCards?.items).toMatchObject([
      { id: "", promptId: "p1", answer: "ラーメン", audience: { visibility: PUBLIC } },
      { id: "c1", promptId: "", question: "趣味は？", answer: "寝ること" },
    ]);
    // Who sees the card that was only moved is left to the server.
    expect(saves[0]?.qaCards?.items[1]?.audience).toBeUndefined();
  });

  it("drops a link left empty", async () => {
    const { saves } = await open(extrasOf({}));
    await fireEvent.press(screen.getByTestId("book-link-add"));
    await fireEvent.press(screen.getByTestId("book-link-add"));
    await fireEvent.changeText(screen.getByTestId("book-link-url-1"), " https://example.com ");
    await fireEvent.press(screen.getByTestId("book-links-save"));
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]?.links?.items).toMatchObject([{ title: "", url: "https://example.com" }]);
  });

  it("says that a titled link has no address, until its title is gone", async () => {
    const { saves } = await open(extrasOf({}));
    await fireEvent.press(screen.getByTestId("book-link-add"));
    await fireEvent.changeText(screen.getByTestId("book-link-title-0"), "My page");
    await fireEvent.press(screen.getByTestId("book-links-save"));
    const wrong = reasonText("LINK_INVALID", { namespace: "profileBook" }) ?? "";
    expect(await screen.findByText(wrong)).toBeOnTheScreen();
    expect(saves).toHaveLength(0);
    await fireEvent.changeText(screen.getByTestId("book-link-title-0"), "");
    await waitFor(() => expect(screen.queryByText(wrong)).toBeNull());
  });

  it("adds a typed favourite by the rule of its name", async () => {
    const { saves } = await open(extrasOf({}));
    await fireEvent.changeText(screen.getByTestId("book-tag-name"), "a,b");
    await fireEvent.press(screen.getByTestId("book-tag-add"));
    expect(screen.queryByTestId("book-tag-a,b")).toBeNull();
    await fireEvent.changeText(screen.getByTestId("book-tag-name"), "tea");
    await fireEvent.press(screen.getByTestId("book-tag-add"));
    expect(await screen.findByTestId("book-tag-tea")).toBeOnTheScreen();
    expect(screen.getByTestId("book-tag-name").props.value).toBe("");
    await fireEvent.press(screen.getByTestId("book-tags-save"));
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]?.tags?.items).toMatchObject([{ name: "tea" }]);
  });

  it("adds a suggested favourite once", async () => {
    const { saves } = await open(extrasOf({}));
    const suggestion = await screen.findByTestId("book-tag-suggestion-ramen");
    await fireEvent.press(suggestion);
    await fireEvent.press(suggestion);
    await fireEvent.press(screen.getByTestId("book-tags-save"));
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]?.tags?.items).toMatchObject([{ name: "ramen" }]);
  });
});

describe("the profile book on a profile", () => {
  const show = async (extras: identity.ProfileExtras | undefined) => {
    jest.mocked(api).mockReturnValue({
      service: () => ({ listEmojis: async () => ({ emojis: [] }) }),
    } as never);
    const profile = create(identity.ProfileSchema, { user: { id: "u2", handle: "mio" }, extras });
    await render(
      <QueryClientProvider client={testQueryClient()}>
        <ProfileBook profile={profile} user={profile.user!} isSelf={false} isFriend={false} />
      </QueryClientProvider>,
    );
  };

  it("is not there when it holds nothing for the viewer", async () => {
    await show(create(identity.ProfileExtrasSchema, { pronouns: "they/them" }));
    expect(screen.queryByTestId("profile-book-view")).toBeNull();
  });

  it("follows no address but a web one", async () => {
    await show(
      create(identity.ProfileExtrasSchema, {
        links: [
          { id: "good", title: "Site", url: "https://example.com" },
          { id: "bad", title: "Trap", url: "intent://example.com" },
        ],
      }),
    );
    expect(screen.getByTestId("profile-link-good").props.accessibilityRole).toBe("link");
    expect(screen.getByTestId("profile-link-bad").props.accessibilityRole).toBeUndefined();
  });
});
