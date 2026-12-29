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

const SUBJECT = { type: common.SubjectType.CHAT_MESSAGE, id: "m1" };

async function show(files: ComponentProps<typeof ReportSheet>["files"]) {
  const createReport = jest.fn(async (_request: object) => ({}));
  jest.mocked(api).mockReturnValue({ service: () => ({ createReport }) } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ReportSheet subject={SUBJECT} attached="[写真]" files={files} onClose={() => {}} />
    </SafeAreaProvider>,
  );
  return createReport;
}

beforeEach(() => {
  said.mockClear();
  mockActive = true;
});

const SENT = "通報を受け付けたよ。教えてくれてありがとう！";

describe("a report of a secret talk's file", () => {
  it("brings the file, and says before who will see it", async () => {
    const upload = jest.fn(async () => ["a1"]);
    const createReport = await show({ count: 1, upload });
    expect(screen.getByText("ファイルをそえる（1件）")).toBeTruthy();
    expect(screen.getByText(/運営チームが中身を見られるようになるよ/)).toBeTruthy();
    expect(upload).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("sheet-HARASSMENT"));
    await waitFor(() => expect(said).toHaveBeenCalledWith(SENT));
    expect(createReport).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: SUBJECT,
        category: engagement.ReportCategory.HARASSMENT,
        evidenceAssetIds: ["a1"],
      }),
    );
  });

  it("leaves it on the phone when the switch is off", async () => {
    const upload = jest.fn(async () => ["a1"]);
    const createReport = await show({ count: 1, upload });
    await fireEvent(screen.getByTestId("report-files"), "valueChange", false);
    await fireEvent.press(screen.getByTestId("sheet-SPAM"));
    await waitFor(() => expect(createReport).toHaveBeenCalled());
    expect(createReport.mock.calls[0]?.[0]).toMatchObject({ evidenceAssetIds: undefined });
    expect(upload).not.toHaveBeenCalled();
  });

  it("is not filed as if it had the file when that could not be sent", async () => {
    const upload = jest.fn(async () => {
      throw new Error("no network");
    });
    const createReport = await show({ count: 1, upload });
    await fireEvent.press(screen.getByTestId("sheet-SPAM"));
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith(expect.stringMatching(/まだ送っていない/)),
    );
    expect(createReport).not.toHaveBeenCalled();
  });

  it("asks nothing about files where there are none", async () => {
    await show(undefined);
    expect(screen.queryByTestId("report-files")).toBeNull();
  });
});

describe("a report", () => {
  it("sends what is reported and the reason, and asks about no other server", async () => {
    const createReport = await show(undefined);
    await fireEvent.press(screen.getByTestId("sheet-HARASSMENT"));
    await waitFor(() => expect(said).toHaveBeenCalledWith(SENT));
    expect(createReport).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: SUBJECT,
        category: engagement.ReportCategory.HARASSMENT,
        forwardToRemote: false,
      }),
    );
  });

  it("says nothing once another account took over", async () => {
    const createReport = await show(undefined);
    createReport.mockImplementation(async () => {
      mockActive = false;
      return {};
    });
    await fireEvent.press(screen.getByTestId("sheet-SPAM"));
    await waitFor(() => expect(createReport).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(said).not.toHaveBeenCalled();
  });
});
