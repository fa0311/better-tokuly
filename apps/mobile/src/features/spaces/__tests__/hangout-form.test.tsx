import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, spaces } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { testQueryClient } from "#/testing/query";
import { HangoutForm, NewHangoutFields } from "../hangout-form";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/emoji/picker", () => ({ EmojiPicker: () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

it("makes a hangout with its name, who is invited and who may invite, then opens it", async () => {
  const sent: unknown[] = [];
  const made = create(spaces.HangoutSchema, { id: "h1", name: "いつメン", emoji: "🛋️" });
  const client = {
    service: () => ({
      createHangout: async (request: object) => {
        sent.push(request);
        return { hangout: made };
      },
    }),
  };
  jest.mocked(currentAccount).mockReturnValue({ sessionId: "s1", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  const onClose = jest.fn();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <NewHangoutFields
          onDone={onClose}
          invited={[create(common.UserSummarySchema, { id: "u2", handle: "aoi" })]}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

  // Without a name nothing is sent, and the field says so.
  await fireEvent.press(screen.getByTestId("hangout-form-create"));
  expect(await screen.findByText("なまえは1〜40文字で入れてね")).toBeOnTheScreen();
  expect(sent).toEqual([]);
  await fireEvent.changeText(screen.getByTestId("hangout-form-name"), "  いつメン ");
  await fireEvent(screen.getByTestId("hangout-form-members-can-invite"), "valueChange", false);
  await fireEvent.press(screen.getByTestId("hangout-form-create"));

  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/spaces/hangouts/h1"));
  expect(sent).toEqual([
    expect.objectContaining({
      name: "いつメン",
      emoji: "🛋️",
      membersCanInvite: false,
      inviteeIds: ["u2"],
    }),
  ]);
  expect(onClose).toHaveBeenCalled();
});

it("saves a hangout's settings as its owner", async () => {
  const sent: unknown[] = [];
  const hangout = create(spaces.HangoutSchema, {
    id: "h1",
    name: "いつメン",
    emoji: "🎮",
    membersCanInvite: true,
  });
  const client = {
    service: () => ({
      updateHangout: async (request: object) => {
        sent.push(request);
        return { hangout: { ...hangout, name: "部活" } };
      },
    }),
  };
  jest.mocked(currentAccount).mockReturnValue({ sessionId: "s1", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  jest.mocked(router.push).mockClear();
  const onClose = jest.fn();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <HangoutForm visible hangout={hangout} onClose={onClose} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

  expect(screen.getByTestId("hangout-form-name").props.value).toBe("いつメン");
  await fireEvent.changeText(screen.getByTestId("hangout-form-name"), "部活");
  await fireEvent.press(screen.getByTestId("hangout-form-create"));

  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(sent).toEqual([
    expect.objectContaining({ hangoutId: "h1", name: "部活", emoji: "🎮", membersCanInvite: true }),
  ]);
  expect(router.push).not.toHaveBeenCalled();
});
