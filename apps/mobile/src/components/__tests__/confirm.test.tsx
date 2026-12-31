import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { Text } from "react-native";
import lifecycle from "#/features/session/lifecycle";
import { said } from "#/testing/overlays";
import { ConfirmDialog, ConfirmHost, confirm, pendingConfirms } from "../confirm";
import { ModalSheetHost, SheetHost } from "../sheet";
import { toast } from "../toast";

const sheets = jest.requireMock<{ __deferNextDismissal(): void }>(
  "@expo/ui/community/bottom-sheet",
);

describe("confirm()", () => {
  it("asks in a sheet and answers yes once the sheet has gone", async () => {
    await render(<ConfirmHost />);
    const onConfirm = jest.fn();
    let answer: boolean | undefined;
    await act(async () => {
      void confirm({
        title: "削除する？",
        description: "もとに戻せません",
        confirmLabel: "削除する",
        danger: true,
        onConfirm,
      }).then((yes) => {
        answer = yes;
      });
    });
    expect(screen.getByText("削除する？")).toBeOnTheScreen();
    expect(screen.getByText("もとに戻せません")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    expect(answer).toBe(true);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("削除する？")).toBeNull();
    expect(pendingConfirms()).toEqual([]);
  });

  it("stays, busy, while what its yes sends is on its way, and goes with the answer", async () => {
    await render(<ConfirmHost />);
    let answer = () => {};
    const send = jest.fn(() => new Promise<void>((resolve) => (answer = resolve)));
    const answers: boolean[] = [];
    await act(async () => {
      void confirm({ title: "削除する？", confirmLabel: "削除", send }).then((yes) =>
        answers.push(yes),
      );
    });
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    expect(screen.getByTestId("confirm-ok")).toBeBusy();
    expect(screen.getByTestId("confirm-cancel")).toBeDisabled();
    // Nothing closes it meanwhile, and nothing is sent twice.
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    expect(screen.getByText("削除する？")).toBeOnTheScreen();
    expect(send).toHaveBeenCalledTimes(1);
    expect(answers).toEqual([]);
    await act(async () => answer());
    expect(screen.queryByText("削除する？")).toBeNull();
    expect(answers).toEqual([true]);
  });

  it("goes on where it was when its yes has the screens built anew, and is not asked again", async () => {
    const view = await render(<ConfirmHost key="before" />);
    let answer = () => {};
    const send = jest.fn(() => new Promise<void>((resolve) => (answer = resolve)));
    const answers: boolean[] = [];
    await act(async () => {
      void confirm({ title: "ブロックする？", confirmLabel: "OK", send }).then((yes) =>
        answers.push(yes),
      );
    });
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    await view.rerender(<ConfirmHost key="after" />);
    expect(screen.getByTestId("confirm-ok")).toBeBusy();
    await act(async () => answer());
    expect(screen.queryByText("ブロックする？")).toBeNull();
    expect(answers).toEqual([true]);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("is answered, and not drawn, when the answer comes while no host is there", async () => {
    const view = await render(<ConfirmHost key="before" />);
    let answer = () => {};
    const answers: boolean[] = [];
    await act(async () => {
      void confirm({
        title: "ブロックする？",
        confirmLabel: "OK",
        send: () => new Promise<void>((resolve) => (answer = resolve)),
      }).then((yes) => answers.push(yes));
    });
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    await view.rerender(<Text>none</Text>);
    await act(async () => answer());
    await view.rerender(<ConfirmHost key="after" />);
    expect(screen.queryByText("ブロックする？")).toBeNull();
    expect(answers).toEqual([true]);
    expect(pendingConfirms()).toEqual([]);
  });

  it("is answered when its yes leaves the modal it is over, and the next question is asked", async () => {
    const app = (modal: boolean) => (
      <>
        {modal && (
          <ModalSheetHost>
            <Text>form</Text>
          </ModalSheetHost>
        )}
        <SheetHost />
        <ConfirmHost />
      </>
    );
    const view = await render(app(true));
    let answer = () => {};
    const answers: boolean[] = [];
    await act(async () => {
      void confirm({
        title: "削除する？",
        confirmLabel: "削除",
        send: () => new Promise<void>((resolve) => (answer = resolve)),
      }).then((yes) => answers.push(yes));
    });
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    // The form is gone before its sheet has finished closing: nothing tells of its end.
    sheets.__deferNextDismissal();
    await act(async () => answer());
    expect(answers).toEqual([]);
    await view.rerender(app(false));
    expect(answers).toEqual([true]);
    await act(async () => void confirm({ title: "もうひとつ削除する？", confirmLabel: "削除" }));
    expect(screen.getByText("もうひとつ削除する？")).toBeOnTheScreen();
  });

  it("stays at a refusal, to be said again or left, which is a no", async () => {
    await render(<ConfirmHost />);
    const answers: boolean[] = [];
    let refusal: Promise<unknown> | undefined = Promise.reject(new Error("refused"));
    const ask = () =>
      confirm({
        title: "削除する？",
        confirmLabel: "削除",
        send: () => refusal ?? Promise.resolve(),
      }).then((yes) => answers.push(yes));
    await act(async () => void ask());
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    expect(screen.getByText("削除する？")).toBeOnTheScreen();
    expect(screen.getByTestId("confirm-ok")).toBeEnabled();
    await fireEvent.press(screen.getByTestId("confirm-cancel"));
    expect(answers).toEqual([false]);

    await act(async () => void ask());
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    refusal = undefined;
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    expect(screen.queryByText("削除する？")).toBeNull();
    expect(answers).toEqual([false, true]);
  });

  it("answers no to cancel and to a tap outside, and asks one question at a time", async () => {
    await render(<ConfirmHost />);
    const answers: boolean[] = [];
    const onCancel = jest.fn();
    await act(async () => {
      void confirm({ title: "ひとつめ", confirmLabel: "OK", onCancel }).then((yes) =>
        answers.push(yes),
      );
      void confirm({ title: "ふたつめ", confirmLabel: "OK" }).then((yes) => answers.push(yes));
    });
    expect(screen.getByText("ひとつめ")).toBeOnTheScreen();
    expect(screen.queryByText("ふたつめ")).toBeNull();
    await fireEvent.press(screen.getByTestId("confirm-cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("ふたつめ")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    expect(answers).toEqual([false, false]);
  });

  it("is answered no when the account it was asked of leaves", async () => {
    await render(<ConfirmHost />);
    const onConfirm = jest.fn();
    const answers: boolean[] = [];
    await act(async () => {
      void confirm({ title: "ブロックする？", confirmLabel: "OK", onConfirm }).then((yes) =>
        answers.push(yes),
      );
      void confirm({ title: "ふたつめ", confirmLabel: "OK" }).then((yes) => answers.push(yes));
    });
    await act(async () => lifecycle.forget());
    expect(answers).toEqual([false, false]);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByText("ブロックする？")).toBeNull();
    expect(pendingConfirms()).toEqual([]);
  });

  it("is drawn by the innermost host only", async () => {
    await render(
      <>
        <ConfirmHost />
        <ConfirmHost />
      </>,
    );
    await act(async () => {
      void confirm({ title: "一度だけ", confirmLabel: "OK" });
    });
    expect(screen.getAllByText("一度だけ")).toHaveLength(1);
  });
});

/** A dialog its owner opens and closes. */
function Owned({ loading, onConfirm }: { loading?: boolean; onConfirm(): void }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Text>{open ? "open" : "closed"}</Text>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="退出しますか？"
        confirmLabel="退出する"
        loading={loading}
        onConfirm={onConfirm}
      />
    </>
  );
}

describe("ConfirmDialog", () => {
  it("leaves closing to its owner after a yes, and closes on cancel", async () => {
    const onConfirm = jest.fn();
    await render(<Owned onConfirm={onConfirm} />);
    await fireEvent.press(screen.getByTestId("confirm-ok"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByText("open")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("confirm-cancel"));
    expect(screen.getByText("closed")).toBeOnTheScreen();
  });

  it("cannot be closed while its answer is on its way", async () => {
    await render(<Owned loading onConfirm={jest.fn()} />);
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    await fireEvent.press(screen.getByTestId("confirm-cancel"));
    expect(screen.getByText("open")).toBeOnTheScreen();
  });
});

describe("toast", () => {
  it("says a message of any kind, with its description", () => {
    toast("ひとこと");
    toast.success("保存したよ", { description: "いつでも直せます" });
    toast.error("うまくいかなかったよ");
    expect(said.mock.calls).toEqual([
      ["ひとこと"],
      ["保存したよ", "いつでも直せます"],
      ["うまくいかなかったよ"],
    ]);
  });
});
