import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, federation } from "@tokuly/api";
import { router } from "expo-router";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { testQueryClient } from "#/testing/query";
import { RemoteAccountView } from "../remote-account";

jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/components/toast", () => ({
  toast: Object.assign(jest.fn(), { error: jest.fn() }),
  WindowToaster: () => null,
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const { RemoteFollowRefusal } = federation;
type Init = Parameters<typeof create<typeof federation.RemoteAccountSchema>>[1];

const movedTo = { actorUrl: "https://new.example/users/bob", address: "@bob@new.example" };
const show = (init: Init, compact = false) =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <RemoteAccountView
        compact={compact}
        account={create(federation.RemoteAccountSchema, {
          actorUrl: "https://old.example/users/bob",
          address: "@bob@old.example",
          ...init,
        })}
      />
    </QueryClientProvider>,
  );

beforeEach(() => jest.mocked(router.push).mockClear());

describe("an account elsewhere that moved", () => {
  it("leads to the new one where the follow button would be", async () => {
    await show({ moved: true, movedTo });
    expect(screen.queryByTestId("remote-follow")).toBeNull();
    for (const id of ["remote-moved", "remote-see-new"]) {
      jest.mocked(router.push).mockClear();
      await fireEvent.press(screen.getByTestId(id));
      expect(router.push).toHaveBeenCalledWith("/fediverse/%40bob%40new.example");
    }
  });

  it("only says that it is no longer used when nobody confirms the new one", async () => {
    await show({ moved: true });
    expect(screen.getByTestId("remote-moved").props.accessibilityRole).toBeUndefined();
    expect(screen.queryByTestId("remote-follow")).toBeNull();
    expect(screen.queryByTestId("remote-see-new")).toBeNull();
  });

  it("can still be unfollowed, in a list too", async () => {
    const followState = federation.RemoteFollowState.FOLLOWING;
    await show({ moved: true, movedTo, followState }, true);
    expect(screen.getByTestId("remote-unfollow")).toBeOnTheScreen();
    expect(screen.getByTestId("remote-moved")).toBeOnTheScreen();
    expect(screen.queryByTestId("remote-see-new")).toBeNull();
  });

  it("is followed like any other while it did not move", async () => {
    await show({});
    expect(screen.getByTestId("remote-follow")).toBeOnTheScreen();
    expect(screen.queryByTestId("remote-moved")).toBeNull();
  });
});

describe("an account of a server the staff limited", () => {
  it("keeps the follow button, which says why instead of following", async () => {
    await show({ followRefusal: RemoteFollowRefusal.SERVER_LIMITED });
    const button = screen.getByTestId("remote-follow");
    expect(button).toHaveStyle({ opacity: 0.55 });
    const why = "このサーバーのアカウントは、いまは新しくフォローできないよ";
    expect(button.props.accessibilityHint).toBe(why);
    await fireEvent.press(button);
    expect(toast).toHaveBeenCalledWith(why);
    expect(currentAccount).not.toHaveBeenCalled();
  });

  it("can still be unfollowed", async () => {
    await show({
      followRefusal: RemoteFollowRefusal.SERVER_LIMITED,
      followState: federation.RemoteFollowState.FOLLOWING,
    });
    expect(screen.getByTestId("remote-unfollow")).toHaveStyle({ opacity: 1 });
  });
});

describe("an account its own server suspended", () => {
  const init = { displayName: "ボブ", followRefusal: RemoteFollowRefusal.ACCOUNT_SUSPENDED };
  const why = "このアカウントは、元のサーバーで停止されているよ";
  const followState = federation.RemoteFollowState.FOLLOWING;

  it("says so in a list before its address, and can be unfollowed", async () => {
    await show({ ...init, followState }, true);
    expect(screen.getByTestId("remote-suspended")).toHaveTextContent(/元のサーバーで停止中/);
    expect(screen.getByText(/@bob@old\.example/)).toBeOnTheScreen();
    // One line like everybody's, however long the address: the row stays as high as it was.
    expect(screen.getByText(/@bob@old\.example/).props.numberOfLines).toBe(1);
    expect(screen.getByTestId("remote-unfollow")).toHaveStyle({ opacity: 1 });
  });

  it("says so on its profile, whose follow button only says why", async () => {
    await show({ ...init, followState });
    expect(screen.getByTestId("remote-closed")).toHaveTextContent(why);
    expect(screen.getByTestId("remote-unfollow")).toBeOnTheScreen();
    await show(init);
    await fireEvent.press(screen.getByTestId("remote-follow"));
    expect(toast).toHaveBeenCalledWith(why);
  });

  it("is told apart from one its server no longer has", async () => {
    await show({ followRefusal: RemoteFollowRefusal.ACCOUNT_GONE, followState });
    expect(screen.getByTestId("remote-closed")).toHaveTextContent(
      "このアカウントは、元のサーバーにもうないよ",
    );
    expect(screen.getByTestId("remote-unfollow")).toBeOnTheScreen();
  });
});

describe("an account elsewhere that is followed", () => {
  it("opens what can be done with the tie, and only that unfollows", async () => {
    await show({ followState: federation.RemoteFollowState.FOLLOWING });
    await fireEvent.press(screen.getByTestId("remote-unfollow"));
    expect(currentAccount).not.toHaveBeenCalled();
    await fireEvent.press(await screen.findByTestId("sheet-remote-unfollow"));
    await waitFor(() => expect(currentAccount).toHaveBeenCalled());
  });
});

it("keeps the place of a banner that cannot be loaded", async () => {
  await show({ header: { url: "https://here.example/proxy/a" } });
  await fireEvent(screen.getByTestId("remote-banner"), "error", { nativeEvent: { error: "" } });
  expect(
    screen.getByTestId("remote-banner-missing", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
});
