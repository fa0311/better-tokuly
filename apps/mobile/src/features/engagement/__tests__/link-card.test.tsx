import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, engagement } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { LinkCard, TextLinkCard } from "../link-card";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/config", () => ({
  ...jest.requireActual("#/lib/config"),
  SERVER_URL: "https://tokuly.test",
}));

const NOTE = "https://tokuly.test/notes/n1";
const HIDDEN = "https://tokuly.test/places/p1";
const PAGE = "https://tokuly.test/settings";

const TARGETS: Record<string, object> = {
  [NOTE]: {
    url: NOTE,
    subject: {
      subject: { type: common.SubjectType.NOTE, id: "n1" },
      available: true,
      title: "あしたの遠足",
      imageUrl: "",
      path: "/notes/n1",
    },
    owner: { id: "u1", handle: "mio", displayName: "みお" },
    state: engagement.SubjectState.UNSPECIFIED,
  },
  [HIDDEN]: {
    url: HIDDEN,
    subject: {
      subject: { type: common.SubjectType.PLACE, id: "" },
      available: false,
      title: "",
      imageUrl: "",
      path: "",
    },
    state: engagement.SubjectState.UNSPECIFIED,
  },
  [PAGE]: { url: PAGE, state: engagement.SubjectState.UNSPECIFIED },
};

function server() {
  const asked: string[][] = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      resolveLinks: async ({ urls }: { urls: string[] }) => {
        asked.push(urls);
        return { targets: urls.map((url) => TARGETS[url]) };
      },
    }),
  } as never);
  return asked;
}

function wrap(children: ReactNode) {
  return <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>;
}

describe("LinkCard", () => {
  beforeEach(() => jest.clearAllMocks());

  it("draws the thing a link names, with its byline, and opens it in the app", async () => {
    server();
    await render(wrap(<LinkCard url={NOTE} />));
    const card = await screen.findByTestId("link-card");
    expect(screen.getByText("あしたの遠足")).toBeTruthy();
    expect(screen.getByText("みお")).toBeTruthy();
    fireEvent.press(card);
    expect(jest.mocked(router.push).mock.calls[0]?.[0]).toContain("n1");
  });

  it("says only that a thing cannot be seen from here", async () => {
    server();
    await render(wrap(<LinkCard url={HIDDEN} fallback={<Text>preview</Text>} />));
    expect(await screen.findByTestId("link-card-unavailable")).toBeTruthy();
    expect(screen.queryByTestId("link-card")).toBeNull();
    expect(screen.queryByText("preview")).toBeNull();
  });

  it("leaves a link that names no thing to its fallback", async () => {
    const asked = server();
    await render(wrap(<LinkCard url={PAGE} fallback={<Text>preview</Text>} />));
    await waitFor(() => expect(asked).toHaveLength(1));
    expect(await screen.findByText("preview")).toBeTruthy();
    expect(screen.queryByTestId("link-card")).toBeNull();
  });
});

describe("TextLinkCard", () => {
  beforeEach(() => jest.clearAllMocks());

  it("gives the first link to this server a card, and asks nothing for other texts", async () => {
    const asked = server();
    await render(
      wrap(
        <>
          <TextLinkCard text={`みて https://example.com/a ${NOTE} ${HIDDEN}`} />
          <TextLinkCard text="https://example.com/only" fallback={<Text>outside</Text>} />
        </>,
      ),
    );
    expect(await screen.findByTestId("link-card")).toBeTruthy();
    expect(screen.getByText("outside")).toBeTruthy();
    expect(asked).toEqual([[NOTE]]);
  });
});
