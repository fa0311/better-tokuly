import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Share } from "react-native";
import { api } from "#/lib/api";
import { copyText } from "#/lib/clipboard";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { InviteCard } from "../invite-card";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/clipboard", () => ({ canCopy: () => true, copyText: jest.fn() }));

const URL = "https://tokuly.example/invite/abc123";

function serve(getMyInvite: () => Promise<unknown>) {
  jest.mocked(api).mockReturnValue({ service: () => ({ getMyInvite }) } as never);
}

const show = () =>
  render(
    <QueryClientProvider
      client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <InviteCard />
    </QueryClientProvider>,
  );

describe("my invite", () => {
  it("draws the link as a QR code, and copies and shares it", async () => {
    serve(async () => ({ invite: { url: URL, introCount: 2 } }));
    const share = jest
      .spyOn(Share, "share")
      .mockResolvedValue({ action: "sharedAction", activityType: undefined });
    await show();
    expect(await screen.findByText(URL)).toBeOnTheScreen();
    expect(screen.getByTestId("my-invite-qr")).toBeOnTheScreen();
    expect(screen.getByText("あなたの招待で 2人が参加しました")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("my-invite-copy")));
    expect(copyText).toHaveBeenCalledWith(URL);
    expect(said).toHaveBeenCalledWith("コピーしました！");

    await act(() => fireEvent.press(screen.getByTestId("my-invite-share")));
    expect(share).toHaveBeenCalledWith({ message: expect.stringContaining(URL) });
  });

  it("says so when the invite did not arrive, and reads it again", async () => {
    let fail = true;
    serve(async () => {
      if (fail) throw new Error("away");
      return { invite: { url: URL, introCount: 0 } };
    });
    await show();
    expect(await screen.findByTestId("my-invite-failed")).toBeOnTheScreen();
    fail = false;
    await act(() => fireEvent.press(screen.getByTestId("my-invite-failed-retry")));
    expect(await screen.findByText(URL)).toBeOnTheScreen();
  });
});
