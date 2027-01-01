import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, engagement } from "@tokuly/api";
import type { ComponentProps } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { ReportSheet } from "../report-sheet";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
let mockActive = true;
jest.mock("#/features/session/account", () => {
  const { api } = jest.requireMock("#/lib/api");
  return {
    currentAccount: () => ({ sessionId: "s1", userId: "me", api: api() }),
    isActive: () => mockActive,
  };
});

const onClose = jest.fn();
const SUBJECT = { type: common.SubjectType.CHAT_MESSAGE, id: "m1" };

async function show(
  evidence?: ComponentProps<typeof ReportSheet>["evidence"],
  given: Partial<ComponentProps<typeof ReportSheet>> = {},
) {
  const createReport = jest.fn(async (_request: object) => ({}));
  jest.mocked(api).mockReturnValue({ service: () => ({ createReport }) } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ReportSheet subject={SUBJECT} evidence={evidence} onClose={onClose} {...given} />
    </SafeAreaProvider>,
  );
  return createReport;
}

async function send(reason: string) {
  await fireEvent.press(screen.getByTestId(`report-${reason}`));
  await fireEvent.press(screen.getByTestId("report-send"));
}

beforeEach(() => {
  onClose.mockClear();
  said.mockClear();
  mockActive = true;
});

const OPENED = [{ messageId: "m1", said: "{}", salt: new Uint8Array(16), files: [] }];
const handing = () =>
  jest.fn(async (withFiles: boolean) => ({
    opened: OPENED,
    evidenceAssetIds: withFiles ? ["a1"] : [],
  }));

const SENT = "通報を受け付けたよ。教えてくれてありがとう！";

describe("a report of a secret talk's message", () => {
  it("brings the file, and says before who will see it", async () => {
    const handIn = handing();
    const createReport = await show({ count: 1, handIn });
    expect(screen.getByText("ファイルをそえる（1件）")).toBeTruthy();
    expect(screen.getByText(/運営チームが中身を見られるようになるよ/)).toBeTruthy();
    // Kept back, a file is still told about.
    expect(screen.getByText(/名前・種類・サイズ/)).toBeTruthy();
    expect(handIn).not.toHaveBeenCalled();
    await send("HARASSMENT");
    await waitFor(() => expect(said).toHaveBeenCalledWith(SENT));
    expect(createReport).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: SUBJECT,
        category: engagement.ReportCategory.HARASSMENT,
        opened: OPENED,
        evidenceAssetIds: ["a1"],
      }),
    );
  });

  it("leaves it on the phone when the switch is off", async () => {
    const handIn = handing();
    const createReport = await show({ count: 1, handIn });
    await fireEvent(screen.getByTestId("report-files"), "valueChange", false);
    await send("SPAM");
    await waitFor(() => expect(createReport).toHaveBeenCalled());
    expect(createReport.mock.calls[0]?.[0]).toMatchObject({
      opened: OPENED,
      evidenceAssetIds: [],
    });
    expect(handIn).toHaveBeenCalledWith(false);
  });

  it("is not filed as if it had the file when that could not be sent", async () => {
    const handIn = jest.fn(async () => {
      throw new Error("no network");
    });
    const createReport = await show({ count: 1, handIn });
    await send("SPAM");
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith(expect.stringMatching(/まだ送っていない/)),
    );
    expect(createReport).not.toHaveBeenCalled();
  });

  it("asks nothing about files where there are none, and brings what the message says", async () => {
    const createReport = await show({ count: 0, handIn: handing() });
    expect(screen.queryByTestId("report-files")).toBeNull();
    expect(screen.getByText(/このデバイスで読める内容/)).toBeTruthy();
    await send("SPAM");
    await waitFor(() => expect(createReport).toHaveBeenCalled());
    expect(createReport.mock.calls[0]?.[0]).toMatchObject({ opened: OPENED });
  });

  it("says nothing of encryption where the server can read along", async () => {
    await show(undefined);
    expect(screen.queryByText(/暗号化/)).toBeNull();
  });
});

describe("a report", () => {
  it("sends what is reported and the reason, and asks about no other server", async () => {
    const createReport = await show(undefined);
    await send("HARASSMENT");
    await waitFor(() => expect(said).toHaveBeenCalledWith(SENT));
    expect(createReport).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: SUBJECT,
        category: engagement.ReportCategory.HARASSMENT,
        forwardToRemote: false,
      }),
    );
  });

  it("waits for the button, with what was written beside the reason", async () => {
    const createReport = await show(undefined, { label: "@nagi" });
    expect(screen.getByText(/^@nagiを通報するよ/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("report-send"));
    await fireEvent.press(screen.getByTestId("report-OTHER"));
    expect(createReport).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("report-text"), " しつこいよ ");
    await send("SPAM");
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(createReport).toHaveBeenCalledTimes(1);
    expect(createReport.mock.calls[0]?.[0]).toMatchObject({
      category: engagement.ReportCategory.SPAM,
      text: "しつこいよ",
    });
  });

  it("stays, with the words, when it could not be sent", async () => {
    const createReport = await show();
    createReport.mockRejectedValueOnce(new Error("no network"));
    await fireEvent.changeText(screen.getByTestId("report-text"), "しつこいよ");
    await send("SPAM");
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByTestId("report-text").props.value).toBe("しつこいよ");
  });

  it("asks of something from another server whether that one is told, and keeps it here unless asked", async () => {
    const createReport = await show(undefined, { remote: true });
    await send("SPAM");
    await waitFor(() => expect(createReport).toHaveBeenCalledTimes(1));
    expect(createReport.mock.calls[0]?.[0]).toMatchObject({ forwardToRemote: false });
    await fireEvent(screen.getByTestId("report-forward"), "valueChange", true);
    await send("SPAM");
    await waitFor(() => expect(createReport).toHaveBeenCalledTimes(2));
    expect(createReport.mock.calls[1]?.[0]).toMatchObject({ forwardToRemote: true });
  });

  it("says nothing once another account took over", async () => {
    const createReport = await show(undefined);
    createReport.mockImplementation(async () => {
      mockActive = false;
      return {};
    });
    await send("SPAM");
    await waitFor(() => expect(createReport).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(said).not.toHaveBeenCalled();
  });
});
