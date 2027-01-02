import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { admin, Code, ConnectError, common, create, identity } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SignInScreen } from "#/features/session/sign-in-screen";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { firstChange } from "#/testing/leaving";
import { testQueryClient } from "#/testing/query";
import { DecisionScreen, DecisionsScreen } from "../decisions-screen";

const mockSignIn = jest.fn();
jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  authClient: () => ({ signIn: (request: unknown) => mockSignIn(request) }),
}));
jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  router: { push: jest.fn(), replace: jest.fn() },
}));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => ({})) }));
jest.mock("#/platform/device", () => ({ clientInfo: async () => ({}) }));
jest.mock("#/features/session/session", () => ({ enterAccount: jest.fn() }));

const Kind = admin.ModerationActionKind;
const at = (days: number) => timestampFromMs(Date.now() + days * 86_400_000);
const decision = (over: Parameters<typeof create<typeof admin.DecisionSchema>>[1] = {}) =>
  create(admin.DecisionSchema, {
    id: "d1",
    kind: Kind.WARN,
    reason: "いやがらせにあたるコメント",
    createdAt: at(-1),
    appealUntil: at(29),
    canAppeal: true,
    ...over,
  });

/** The decision service over `decisions`: what it was asked, and what it refuses an appeal with. */
function serviceOf(decisions: admin.Decision[], refusal?: ConnectError) {
  const asked: { appealToken?: string; text?: string }[] = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listMyDecisions: async (request: { appealToken?: string }) => {
        asked.push(request);
        return create(admin.ListMyDecisionsResponseSchema, { decisions });
      },
      getMyDecision: async ({ decisionId }: { decisionId: string }) => {
        const found = decisions.find(({ id }) => id === decisionId);
        if (!found) throw new ConnectError("gone", Code.NotFound);
        return create(admin.GetMyDecisionResponseSchema, { decision: found });
      },
      appealDecision: async (request: { decisionId: string; text: string }) => {
        asked.push(request);
        if (refusal) throw refusal;
        const found = decisions.find(({ id }) => id === request.decisionId);
        return create(admin.AppealDecisionResponseSchema, {
          decision: create(admin.DecisionSchema, {
            ...found!,
            canAppeal: false,
            appeal: create(admin.DecisionAppealSchema, {
              text: request.text,
              state: admin.AppealState.SENT,
              createdAt: at(0),
            }),
          }),
        });
      },
    }),
  } as never);
  return asked;
}

const show = (children: ReactNode) =>
  render(
    <QueryClientProvider
      client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      {children}
    </QueryClientProvider>,
  );

beforeEach(() => jest.clearAllMocks());

test("a decision says what and why, and takes one appeal", async () => {
  const asked = serviceOf([decision()]);
  await show(<DecisionScreen decisionId="d1" />);
  expect(await screen.findByText("警告しました")).toBeOnTheScreen();
  expect(screen.getByText("いやがらせにあたるコメント")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("appeal-submit"));
  expect(await screen.findByText("理由を1〜2000文字で入力してください")).toBeOnTheScreen();
  expect(asked.some(({ text }) => text !== undefined)).toBe(false);
  await firstChange(() => fireEvent.changeText(screen.getByTestId("appeal-text"), " 冗談でした "));
  await fireEvent.press(screen.getByTestId("appeal-submit"));
  expect(await screen.findByText("異議を受け付けました")).toBeOnTheScreen();
  expect(asked.at(-1)).toMatchObject({ decisionId: "d1", text: "冗談でした" });
  expect(screen.getByText("冗談でした")).toBeOnTheScreen();
  expect(screen.queryByTestId("appeal-text")).toBeNull();
});

test("a refused appeal says why and keeps the words", async () => {
  serviceOf([decision()], new ConnectError("no", Code.Unavailable));
  await show(<DecisionScreen decisionId="d1" />);
  await fireEvent.changeText(await screen.findByTestId("appeal-text"), "冗談でした");
  await fireEvent.press(screen.getByTestId("appeal-submit"));
  await waitFor(() => expect(screen.getByRole("alert")).toBeOnTheScreen());
  expect(screen.getByDisplayValue("冗談でした")).toBeOnTheScreen();
});

test.each([
  [admin.ContentReturn.SHOWN_AGAIN, "削除した内容はもとに戻ります。"],
  [admin.ContentReturn.WAITS, /質問・回答も、いまは削除されています。それがもとに戻ったときに/],
  [admin.ContentReturn.NEVER, /もとに戻すことはできません/],
])("the answer says what becomes of the content (%s)", async (contentReturn, words) => {
  serviceOf([
    decision({
      kind: Kind.REMOVE_CONTENT,
      canAppeal: false,
      undone: true,
      appeal: {
        text: "まちがいです",
        createdAt: at(-1),
        state: admin.AppealState.ANSWERED,
        outcome: admin.AppealOutcome.REVERSED,
        answer: "確認の結果、取り消します。",
        answeredAt: at(0),
        contentReturn,
        contentStandsOn:
          contentReturn === admin.ContentReturn.WAITS
            ? common.SubjectType.RECEIVED_QUESTION
            : common.SubjectType.UNSPECIFIED,
      },
    }),
  ]);
  await show(<DecisionScreen decisionId="d1" />);
  expect(await screen.findByText("確認の結果、取り消します。")).toBeOnTheScreen();
  expect(screen.getByText(words)).toBeOnTheScreen();
});

test("the list opens one, and somebody else's is not there", async () => {
  serviceOf([decision()]);
  await show(<DecisionsScreen />);
  await fireEvent.press(await screen.findByTestId("decision-d1"));
  expect(router.push).toHaveBeenCalledWith("/decisions/d1");
  await show(<DecisionScreen decisionId="d2" />);
  expect(await screen.findByText("もう見られないみたい")).toBeOnTheScreen();
  expect(screenFor("/decisions/d1")).toBe("/decisions/d1");
});

test("a suspended account appeals from the sign-in screen, without a session", async () => {
  const asked = serviceOf([
    decision({ id: "w1" }),
    decision({ id: "s1", kind: Kind.SUSPEND, reason: "宣伝が続いたため", expiresAt: at(7) }),
  ]);
  mockSignIn.mockRejectedValue(
    new ConnectError("suspended", Code.PermissionDenied, undefined, [
      { desc: identity.AccountSuspendedSchema, value: { appealToken: "sealed" } },
    ]),
  );
  await show(<SignInScreen />);
  await fireEvent.changeText(screen.getByTestId("sign-in-identifier"), "haru");
  await fireEvent.changeText(screen.getByTestId("sign-in-password"), "correct horse battery");
  await fireEvent.press(screen.getByTestId("sign-in-submit"));
  // The suspension first, whatever came after it.
  expect(await screen.findByText("宣伝が続いたため")).toBeOnTheScreen();
  expect(asked[0]).toMatchObject({ appealToken: "sealed" });
  await fireEvent.changeText(screen.getByTestId("appeal-text"), "宣伝ではありません");
  await fireEvent.press(screen.getByTestId("appeal-submit"));
  expect(await screen.findByText(/メールでお知らせします/)).toBeOnTheScreen();
  expect(asked.at(-1)).toMatchObject({ appealToken: "sealed", decisionId: "s1" });
  await fireEvent.press(screen.getByTestId("suspended-back"));
  expect(screen.getByTestId("sign-in-screen")).toBeOnTheScreen();
});

test("a suspended account has itself deleted from the sign-in screen, and takes it back", async () => {
  const listed = { listMyDecisions: async () => create(admin.ListMyDecisionsResponseSchema, {}) };
  const requestAccountDeletion = jest.fn();
  const cancelAccountDeletion = jest.fn(async () => ({}));
  jest.mocked(api).mockReturnValue({
    service: () => ({ ...listed, requestAccountDeletion, cancelAccountDeletion }),
  } as never);
  const account = { appealToken: "sealed", handle: "haru", hasPassword: true };
  mockSignIn.mockRejectedValue(
    new ConnectError("suspended", Code.PermissionDenied, undefined, [
      { desc: identity.AccountSuspendedSchema, value: account },
    ]),
  );
  await show(<SignInScreen />);
  await fireEvent.changeText(screen.getByTestId("sign-in-identifier"), "haru@example.com");
  await fireEvent.changeText(screen.getByTestId("sign-in-password"), "correct horse battery");
  await fireEvent.press(screen.getByTestId("sign-in-submit"));

  await fireEvent.press(await screen.findByTestId("deletion-start"));
  expect(screen.getByText("アカウントを削除しますか？")).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByTestId("deletion-password"), "wrong");
  expect(screen.getByTestId("deletion-confirm")).toBeDisabled();
  // Nor does the keyboard's own key ask for it before the handle is there.
  await fireEvent(screen.getByTestId("deletion-handle"), "submitEditing");
  expect(requestAccountDeletion).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByTestId("deletion-handle"), "@Haru");
  requestAccountDeletion.mockRejectedValueOnce(
    new ConnectError("no", Code.Unauthenticated, { "x-tokuly-error": "INVALID_CREDENTIALS" }),
  );
  await fireEvent.press(screen.getByTestId("deletion-confirm"));
  expect(await screen.findByText("パスワードが違います")).toBeOnTheScreen();

  requestAccountDeletion.mockResolvedValueOnce({ deletionScheduledAt: at(30) });
  await fireEvent.changeText(screen.getByTestId("deletion-password"), "correct horse battery");
  await fireEvent.press(screen.getByTestId("deletion-confirm"));
  expect(await screen.findByTestId("deletion-scheduled")).toBeOnTheScreen();
  expect(screen.getByText(/に削除されます$/)).toBeOnTheScreen();
  expect(requestAccountDeletion).toHaveBeenLastCalledWith({
    appealToken: "sealed",
    currentPassword: "correct horse battery",
    reason: "",
  });

  // Taken back, its part keeps the height it had with the date: the screen does not get shorter under the finger.
  const part = screen.getByTestId("deletion-section");
  await fireEvent(part, "layout", { nativeEvent: { layout: { height: 288 } } });
  expect(part).not.toHaveStyle({ minHeight: 288 });
  await fireEvent.press(screen.getByTestId("deletion-cancel"));
  expect(await screen.findByTestId("deletion-start")).toBeOnTheScreen();
  expect(screen.getByTestId("deletion-section")).toHaveStyle({ minHeight: 288 });
  expect(cancelAccountDeletion).toHaveBeenCalledWith({ appealToken: "sealed" });
});

test("a suspended account whose deletion was asked for finds its date", async () => {
  serviceOf([]);
  mockSignIn.mockRejectedValue(
    new ConnectError("suspended", Code.PermissionDenied, undefined, [
      {
        desc: identity.AccountSuspendedSchema,
        value: { appealToken: "sealed", handle: "haru", deletionScheduledAt: at(12) },
      },
    ]),
  );
  await show(<SignInScreen />);
  await fireEvent.changeText(screen.getByTestId("sign-in-identifier"), "haru");
  await fireEvent.changeText(screen.getByTestId("sign-in-password"), "correct horse battery");
  await fireEvent.press(screen.getByTestId("sign-in-submit"));
  expect(await screen.findByTestId("deletion-scheduled")).toBeOnTheScreen();
  expect(screen.queryByTestId("deletion-start")).toBeNull();
});
