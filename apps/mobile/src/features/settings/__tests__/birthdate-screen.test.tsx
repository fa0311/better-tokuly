import type { MessageInitShape } from "@bufbuild/protobuf";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, identity } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { chooseBirthday } from "#/testing/birthday";
import { testQueryClient } from "#/testing/query";
import { BirthdateScreen } from "../birthdate-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

const { CORRECTION, REQUEST } = identity.BirthdateChangeRoute;

/** An adult's account whose server answers a change with `route`; what was sent. */
async function open(
  state: MessageInitShape<typeof identity.BirthdateStateSchema>,
  route = CORRECTION,
) {
  const sent: { birthdate: string; reason: string }[] = [];
  const me = (birthdate: string) =>
    create(identity.MeSchema, { user: { id: "u1" }, birthdate, minor: false });
  const service = {
    getBirthdate: async () => ({ state: create(identity.BirthdateStateSchema, state) }),
    previewBirthdateChange: async () =>
      create(identity.PreviewBirthdateChangeResponseSchema, {
        route,
        limits:
          route === REQUEST
            ? identity.BirthdateLimits.UNDER_16
            : identity.BirthdateLimits.UNSPECIFIED,
      }),
    changeBirthdate: async (request: { birthdate: string; reason: string }) => {
      sent.push(request);
      const waits = route === REQUEST;
      return create(identity.ChangeBirthdateResponseSchema, {
        route,
        me: me(waits ? "2000-01-01" : request.birthdate),
        state: waits
          ? { birthdate: "2000-01-01", waiting: { ...request } }
          : { birthdate: request.birthdate },
      });
    },
  };
  const answering = {
    service: () => service,
    session: { updateMe: jest.fn(), refresh: jest.fn() },
  };
  jest.mocked(api).mockReturnValue(answering as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: me("2000-01-01") } as never,
  });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <BirthdateScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByText("2000年1月1日");
  return { sent };
}

describe("the birthdate screen", () => {
  it("says what a correction does before it is made", async () => {
    const { sent } = await open({ birthdate: "2000-01-01" });
    await chooseBirthday("birthdate-new", "2001-02-03");
    await fireEvent.press(screen.getByTestId("birthdate-check"));
    await screen.findByText(/いまの設定や使える機能は、自動では変わらないよ/);
    expect(sent).toEqual([]);
    expect(screen.queryByTestId("birthdate-reason")).toBeNull();

    await fireEvent.press(screen.getByTestId("birthdate-confirm-ok"));
    await waitFor(() => expect(sent).toEqual([{ birthdate: "2001-02-03", reason: "" }]));
    await screen.findByText("2001年2月3日");
  });

  it("asks for the reason of a request, names the limits, and shows that it waits", async () => {
    const { sent } = await open({ birthdate: "2000-01-01" }, REQUEST);
    await chooseBirthday("birthdate-new", "2011-02-03");
    await fireEvent.press(screen.getByTestId("birthdate-check"));
    await screen.findByText(/18歳未満を守る制限がすぐにかかるよ/);
    expect(screen.getByText(/みんなに公開できなくなるよ/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("birthdate-confirm-ok"));
    expect(sent).toEqual([]);

    await fireEvent.changeText(screen.getByTestId("birthdate-reason"), " まちがえた ");
    await fireEvent.press(screen.getByTestId("birthdate-confirm-ok"));
    await screen.findByTestId("birthdate-waiting");
    expect(sent).toEqual([{ birthdate: "2011-02-03", reason: "まちがえた" }]);
    expect(screen.queryByTestId("birthdate-new")).toBeNull();
  });

  it("says when another request may be sent, and leaves the form for what takes none", async () => {
    const nextRequestAt = fromDate(new Date(Date.now() + 86_400_000));
    await open({ birthdate: "2000-01-01", nextRequestAt });
    expect(screen.getByTestId("birthdate-later-note")).toBeTruthy();
    expect(screen.getByTestId("birthdate-new")).toBeTruthy();
  });
});
