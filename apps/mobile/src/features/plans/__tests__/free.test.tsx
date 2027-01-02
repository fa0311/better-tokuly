import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, plans, toMillis } from "@tokuly/api";
import { router } from "expo-router";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { rememberSession } from "#/features/session/kept";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { positionSoon } from "#/platform/location";
import { permissionState } from "#/platform/permissions";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { takePlanDraft } from "../draft";
import { FreeScreen } from "../free/free-screen";
import { FreeRow, FreeStrip } from "../free/strip";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("#/platform/location", () => ({ positionSoon: jest.fn() }));
jest.mock("#/platform/permissions", () => ({
  permissionState: jest.fn(async () => "granted"),
  requestPermission: jest.fn(),
  openPermissionSettings: jest.fn(),
}));
const mockKept = new Map<string, string>();
jest.mock("#/platform/kept", () => ({
  readKept: async (name: string) => mockKept.get(name) ?? null,
  writeKept: (name: string, text: string) => void mockKept.set(name, text),
  removeKept: (name: string) => void mockKept.delete(name),
  keepOnly: jest.fn(),
}));

const user = (id: string) => ({ id, handle: id, displayName: id.toUpperCase() });
const hour = 3_600_000;

const sets: plans.SetFreeStatusRequest[] = [];

/** A friend free for the next two hours, as the server lists her. */
const aoi = () =>
  create(plans.FreeStatusSchema, {
    user: user("aoi"),
    startsAt: fromDate(new Date(Date.now() - hour)),
    endsAt: fromDate(new Date(Date.now() + 2 * hour)),
    note: "カラオケ行きたい〜",
  });

function server(
  start?: plans.FreeStatus,
  { fails = false, refuses = "", answered = Promise.resolve() } = {},
) {
  const calls: string[] = [];
  sets.length = 0;
  let told = [user("aoi")];
  let mine: plans.FreeStatus | undefined = start;
  const service = {
    listFreeFriends: async () => {
      if (fails) throw new Error("the connection dropped");
      return { statuses: [aoi()], mine, page: { nextCursor: "" } };
    },
    listFriends: async () => ({ friends: [{ user: user("aoi") }] }),
    listFreeAnswers: async () => ({
      answers: [{ user: user("ren"), message: "行こう！", createdAt: fromDate(new Date()) }],
      page: { nextCursor: "" },
    }),
    listFreeAlerts: async () => ({ users: told }),
    setFreeAlert: async (request: { userId: string; enabled: boolean }) => {
      calls.push(`alert:${request.userId}:${request.enabled}`);
      if (!request.enabled) told = told.filter((other) => other.id !== request.userId);
      return {};
    },
    clearFreeStatus: async () => {
      calls.push("clear");
      mine = undefined;
      return {};
    },
    answerFreeStatus: async (request: { userId: string; message: string }) => {
      calls.push(`answer:${request.userId}${request.message && `:${request.message}`}`);
      await answered;
      return {
        status: { ...aoi(), answeredByMe: true },
        planDraft: { title: "カラオケ", inviteeIds: ["aoi"] },
      };
    },
    setFreeStatus: async (request: plans.SetFreeStatusRequest) => {
      sets.push(request);
      if (refuses)
        throw new ConnectError("no", Code.InvalidArgument, { "x-tokuly-error": refuses });
      calls.push(`set:${request.window}:${request.audience}:${request.chosenUserIds.join(",")}`);
      mine = create(plans.FreeStatusSchema, {
        user: user("me"),
        startsAt: fromDate(new Date()),
        endsAt: fromDate(new Date(Date.now() + 3 * hour)),
        area: request.area,
      });
      return { status: mine };
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return calls;
}

async function strip(children = <FreeStrip />) {
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: user("me"), timeZone: "Asia/Tokyo" } },
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("ひま", () => {
  beforeEach(() => {
    mockKept.clear();
    takePlanDraft();
    jest.mocked(router.push).mockClear();
    rememberSession({ status: "signedIn", sessionId: "s", me: {} } as never);
  });

  it("shows a free friend, and answers あそぼ！ once", async () => {
    const calls = server();
    await strip();
    expect(await screen.findByTestId("free-friend-aoi")).toBeOnTheScreen();
    expect(screen.getByText("今ひま")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("free-asobo-aoi")));
    expect(calls).toEqual(["answer:aoi"]);
    expect(await screen.findByTestId("free-friend-sheet")).toBeOnTheScreen();
    expect(screen.getByText("送った")).toBeOnTheScreen();

    // The plan the server prepared goes along to the new-plan screen.
    await act(() => fireEvent.press(screen.getByTestId("free-make-plan")));
    expect(router.push).toHaveBeenCalledWith("/plans/new?invite=aoi");
    expect(takePlanDraft()?.title).toBe("カラオケ");
  });

  it("keeps what is typed for a friend while the words before it are on their way", async () => {
    let arrive = () => {};
    const calls = server(undefined, { answered: new Promise((resolve) => (arrive = resolve)) });
    await strip();
    await act(async () => fireEvent.press(await screen.findByTestId("free-open-aoi")));
    const field = () => screen.getByTestId("free-message");
    await act(() => fireEvent.changeText(field(), "行こう"));
    await act(() => fireEvent.press(screen.getByTestId("free-send")));
    expect(calls).toEqual(["answer:aoi:行こう"]);
    await act(() => fireEvent.changeText(field(), "行こう！どこ？"));
    await act(async () => arrive());
    await waitFor(() => expect(field().props.value).toBe("！どこ？"));
  });

  it("says ひま with a tap on when, to the friends by default", async () => {
    const calls = server();
    await strip();
    await act(() => fireEvent.press(screen.getByTestId("free-set")));
    await act(async () => fireEvent.press(await screen.findByTestId("free-window-tonight")));
    expect(calls).toEqual([`set:${plans.FreeWindow.TONIGHT}:${plans.FreeAudience.FRIENDS}:`]);
    expect(await screen.findByTestId("free-mine")).toBeOnTheScreen();
  });

  it("keeps the chosen friends when ひま is changed", async () => {
    const calls = server(
      create(plans.FreeStatusSchema, {
        user: user("me"),
        startsAt: fromDate(new Date()),
        endsAt: fromDate(new Date(Date.now() + hour)),
        audience: plans.FreeAudience.CHOSEN,
        chosen: [user("aoi")],
      }),
    );
    await strip(<FreeScreen />);
    const edit = await screen.findByTestId("free-edit");
    await act(() => fireEvent.press(edit));
    expect(await screen.findByTestId("plan-friend-chip-aoi")).toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByTestId("free-window-today")));
    expect(calls).toEqual([`set:${plans.FreeWindow.TODAY}:${plans.FreeAudience.CHOSEN}:aoi`]);
  });

  it("keeps the sheet and what was typed when it is refused, and says why under its field", async () => {
    server(undefined, { refuses: "NOTE_TOO_LONG" });
    await strip();
    await act(() => fireEvent.press(screen.getByTestId("free-set")));
    await act(async () => fireEvent.changeText(await screen.findByTestId("free-note"), "カラオケ"));
    await act(() => fireEvent.press(screen.getByTestId("free-window-now")));
    expect(sets).toHaveLength(1);
    expect(screen.getByRole("alert")).toBeOnTheScreen();
    expect(screen.getByTestId("free-note").props.value).toBe("カラオケ");
    // It is about the note: a change of it takes the words away.
    await act(() => fireEvent.changeText(screen.getByTestId("free-note"), "カラ"));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("starts from the audience of last time, and never opens on a wider one", async () => {
    server();
    await strip();
    await act(() => fireEvent.press(screen.getByTestId("free-set")));
    await act(async () => fireEvent.press(await screen.findByTestId("free-audience")));
    const best = await screen.findByTestId("free-audience-bestFriends");
    await act(() => fireEvent.press(best));
    await act(() => fireEvent.press(screen.getByTestId("free-window-now")));
    expect([...mockKept.values()].at(-1)).toContain(String(plans.FreeAudience.BEST_FRIENDS));
    await screen.unmount();

    const calls = server();
    await strip();
    await act(() => fireEvent.press(screen.getByTestId("free-set")));
    const now = await screen.findByTestId("free-window-now");
    await act(() => fireEvent.press(now));
    expect(calls).toEqual([`set:${plans.FreeWindow.NOW}:${plans.FreeAudience.BEST_FRIENDS}:`]);
  });

  it("sends the place and the rough area only when switched on", async () => {
    server();
    jest.mocked(positionSoon).mockResolvedValue({ lat: 35.6, lng: 139.7 } as never);
    await strip();
    await act(() => fireEvent.press(screen.getByTestId("free-set")));
    const place = await screen.findByTestId("free-place");
    await act(() => fireEvent.press(place));
    await act(() => fireEvent.changeText(screen.getByTestId("free-area-name"), " 渋谷 "));
    await act(() => fireEvent.press(screen.getByTestId("free-window-now")));
    expect(sets[0]).toMatchObject({ areaName: "渋谷", area: undefined });
    expect(positionSoon).not.toHaveBeenCalled();
  });

  it("keeps the area of a status that is changed, unless the permission is gone", async () => {
    const mine = create(plans.FreeStatusSchema, {
      user: user("me"),
      startsAt: fromDate(new Date()),
      endsAt: fromDate(new Date(Date.now() + hour)),
      area: { lat: 35.6, lng: 139.7 },
      areaName: "渋谷",
    });
    server(mine);
    await strip(<FreeScreen />);
    const edit = await screen.findByTestId("free-edit");
    await act(() => fireEvent.press(edit));
    const now = await screen.findByTestId("free-window-now");
    await act(() => fireEvent.press(now));
    expect(sets[0]).toMatchObject({ areaName: "渋谷", area: { lat: 35.6, lng: 139.7 } });

    jest.mocked(permissionState).mockResolvedValueOnce("denied");
    const again = await screen.findByTestId("free-edit");
    await act(() => fireEvent.press(again));
    const today = await screen.findByTestId("free-window-today");
    await act(() => fireEvent.press(today));
    expect(sets[1]?.area).toBeUndefined();
    expect(said).toHaveBeenCalledWith("現在地がわからなかったよ");
  });

  it("sends nothing when another account takes over while the position is looked up", async () => {
    server(
      create(plans.FreeStatusSchema, {
        user: user("me"),
        startsAt: fromDate(new Date()),
        endsAt: fromDate(new Date(Date.now() + hour)),
        area: { lat: 35.6, lng: 139.7 },
      }),
    );
    let found = (_: unknown) => {};
    jest.mocked(positionSoon).mockReturnValueOnce(
      new Promise((resolve) => {
        found = resolve;
      }) as never,
    );
    await strip(<FreeScreen />);
    const edit = await screen.findByTestId("free-edit");
    await act(() => fireEvent.press(edit));
    const now = await screen.findByTestId("free-window-now");
    await act(() => fireEvent.press(now));
    await act(async () => {
      useSessionStore.setState({
        state: { status: "signedIn", sessionId: "other", me: { user: user("other") } },
      } as never);
      found({ lat: 35.6, lng: 139.7 });
    });
    expect(sets).toEqual([]);
    expect([...mockKept.keys()].filter((name) => name.endsWith(".free"))).toEqual([]);
  });

  it("keeps the four choices of when under the fields, where the keyboard does not cover them", async () => {
    server();
    await strip();
    await act(() => fireEvent.press(screen.getByTestId("free-set")));
    const now = await screen.findByTestId("free-window-now");
    const fields = screen.getByTestId("free-fields");
    expect(fields).toContainElement(screen.getByTestId("free-note"));
    for (const choice of [
      now,
      ...["today", "tonight", "weekend"].map((key) => screen.getByTestId(`free-window-${key}`)),
    ])
      expect(fields).not.toContainElement(choice);
  });

  it("publishes a window of one's own", async () => {
    server();
    await strip();
    await act(() => fireEvent.press(screen.getByTestId("free-set")));
    const custom = await screen.findByTestId("free-custom");
    await act(() => fireEvent.press(custom));
    await act(() => fireEvent.press(screen.getByTestId("free-publish-custom")));
    const [request] = sets;
    expect(request?.window).toBe(plans.FreeWindow.CUSTOM);
    expect(toMillis(request?.endsAt) - toMillis(request?.startsAt)).toBe(3 * hour);
  });
});

describe("the row above the conversations", () => {
  it("offers ひま in its small form until it is known that nobody else is there", async () => {
    server();
    let answer = () => {};
    const asked = new Promise<void>((resolve) => {
      answer = resolve;
    });
    jest.mocked(api).mockReturnValue({
      service: () => ({
        listFreeFriends: async () => {
          await asked;
          return { statuses: [], page: { nextCursor: "" } };
        },
      }),
    } as never);
    await strip(<FreeRow />);
    expect(screen.getByTestId("free-set")).toBeOnTheScreen();
    expect(screen.queryByText("みんなに知らせる")).toBeNull();
    await act(async () => answer());
    expect(await screen.findByText("みんなに知らせる")).toBeOnTheScreen();
  });

  it("shows nobody before its host knows what stands in front of them", async () => {
    server();
    const host = (waiting: boolean) => (
      <FreeRow waiting={waiting}>
        <Text>通話中</Text>
      </FreeRow>
    );
    await strip(host(true));
    // The friends are read by now, and still what comes before them is not.
    await act(async () => {});
    expect(screen.queryByTestId("free-friend-aoi")).toBeNull();
    expect(screen.queryByText("みんなに知らせる")).toBeNull();
    await screen.unmount();
    await strip(host(false));
    expect(await screen.findByTestId("free-friend-aoi")).toBeOnTheScreen();
    expect(screen.getByText("通話中")).toBeOnTheScreen();
  });
});

describe("the ひま page", () => {
  const free = () =>
    create(plans.FreeStatusSchema, {
      user: user("me"),
      startsAt: fromDate(new Date()),
      endsAt: fromDate(new Date(Date.now() + hour)),
    });

  it("shows who answered, and ends the status", async () => {
    const calls = server(free());
    await strip(<FreeScreen />);
    expect(await screen.findByTestId("free-answer-ren")).toBeOnTheScreen();
    expect(screen.getByText("行こう！")).toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByTestId("free-end-now")));
    expect(calls).toEqual(["clear"]);
    expect(await screen.findByTestId("free-set")).toBeOnTheScreen();
  });

  it("answers a friend with a few words, and stops an alert", async () => {
    const calls = server();
    await strip(<FreeScreen />);
    const row = await screen.findByTestId("free-row-open-aoi");
    await act(() => fireEvent.press(row));
    await act(() => fireEvent.changeText(screen.getByTestId("free-message"), "どこ行く？"));
    await act(() => fireEvent.press(screen.getByTestId("free-send")));
    const remove = await screen.findByTestId("free-alert-remove-aoi");
    await act(() => fireEvent.press(remove));
    expect(calls).toEqual(["answer:aoi:どこ行く？", "alert:aoi:false"]);
    await waitFor(() => expect(screen.queryByTestId("free-alert-aoi")).toBeNull());
  });

  it("offers another try when it cannot be read", async () => {
    server(undefined, { fails: true });
    await strip(<FreeScreen />);
    expect(await screen.findByTestId("free-failed")).toBeOnTheScreen();
  });
});
