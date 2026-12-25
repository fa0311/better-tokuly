import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, federation } from "@tokuly/api";
import { router } from "expo-router";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { testQueryClient } from "#/testing/query";
import { RemoteAccountView } from "../remote-account";

jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/components/toast", () => ({ toast: Object.assign(jest.fn(), { error: jest.fn() }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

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
    await show({ followRefused: true });
    const button = screen.getByTestId("remote-follow");
    expect(button).toHaveStyle({ opacity: 0.55 });
    const why = "このサーバーのアカウントは、いまは新しくフォローできないよ";
    expect(button.props.accessibilityHint).toBe(why);
    await fireEvent.press(button);
    expect(toast).toHaveBeenCalledWith(why);
    expect(currentAccount).not.toHaveBeenCalled();
  });

  it("can still be unfollowed", async () => {
    await show({ followRefused: true, followState: federation.RemoteFollowState.FOLLOWING });
    expect(screen.getByTestId("remote-unfollow")).toHaveStyle({ opacity: 1 });
  });
});
