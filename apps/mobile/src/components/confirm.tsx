import { sendYes } from "@tokuly/core/actions";
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import i18n from "#/lib/i18n";
import { Button } from "./button";
import { typingNow } from "./keyboard";
import { FormScrollView } from "./reveal";
import { currentSheetHost, Sheet, SheetHostScope, useHostStands } from "./sheet";

/** What a yes does: `send` for what goes to the server, `onConfirm` for the rest. */
type Yes =
  | {
      /** Says a refusal itself, then rejects or resolves with `REFUSED` (`sendYes`). */ send(): Promise<unknown>;
      onConfirm?: never;
    }
  | { onConfirm(): void; send?: never };

/**
 * Asks before doing something that cannot be undone (or costs coins), as the web's
 * `ConfirmDialog`: a sheet with what is asked, a line on what follows, and two buttons. The
 * caller owns `open`. What the yes sends to the server is `send`: the question stays, busy, until the
 * answer is in, closes itself once it is done and stays at a refusal (`sendYes` of `@tokuly/core/actions`). For any other yes, `onConfirm`
 * closes it, and while `loading` nothing else does. For a question asked from a handler, `confirm()` below is shorter.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  danger,
  loading: held,
  confirmDisabled,
  instead,
  onConfirm,
  send,
  onDismiss,
  children,
  testID = "confirm",
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description?: string;
  confirmLabel: string;
  /** Instead of キャンセル, where the way out has a better name (あとで, 編集を続ける). */
  cancelLabel?: string;
  /** Styles the confirm button as destructive. */
  danger?: boolean;
  loading?: boolean;
  /** Keeps the confirm button from being pressed (say why in `children`). */
  confirmDisabled?: boolean;
  /** A third answer, between the one that is confirmed and the way out: the three stand one under the other. */
  instead?: { label: string } & (
    | { send(): Promise<unknown>; onPress?: never }
    | { onPress(): void; send?: never }
  );
  /** After the sheet has finished closing (what opens next waits for it). */
  onDismiss?(): void;
  /** Extra content between the description and the buttons (a summary, a reason field). */
  children?: ReactNode;
  testID?: string;
} & Yes) {
  const { t } = useTranslation("common");
  /** Which answer is on its way. */
  const [sending, setSending] = useState<"yes" | "instead">();
  const said = useRef(false);
  const loading = held || sending !== undefined;
  const sends = (answer: "yes" | "instead", what: () => Promise<unknown>) =>
    void sendYes(
      {
        said,
        busy: (on) => setSending(on ? answer : undefined),
        close: () => onOpenChange(false),
      },
      what,
    );
  const yes = () => (send ? sends("yes", send) : onConfirm());
  const other = () => {
    if (instead?.send) sends("instead", instead.send);
    else instead?.onPress();
  };
  const leave = (
    <Button
      variant="secondary"
      block
      disabled={loading}
      onPress={() => onOpenChange(false)}
      testID={`${testID}-cancel`}
    >
      {cancelLabel ?? t("actions.cancel")}
    </Button>
  );
  const go = (
    <Button
      variant={danger ? "danger" : "primary"}
      block
      loading={held || sending === "yes"}
      disabled={confirmDisabled || loading}
      onPress={yes}
      testID={`${testID}-ok`}
    >
      {confirmLabel}
    </Button>
  );
  return (
    <Sheet
      visible={open}
      onClose={() => onOpenChange(false)}
      onDismiss={onDismiss}
      dismissible={!loading}
      testID={testID}
    >
      <FormScrollView
        contentContainerClassName="gap-3 px-3 pt-2 pb-1"
        footer={
          instead ? (
            <View className="gap-2">
              {go}
              <Button
                variant="secondary"
                block
                loading={sending === "instead"}
                disabled={loading}
                onPress={other}
                testID={`${testID}-instead`}
              >
                {instead.label}
              </Button>
              {leave}
            </View>
          ) : (
            <View className="flex-row items-center gap-3">
              <View className="flex-1">{leave}</View>
              <View className="flex-1">{go}</View>
            </View>
          )
        }
      >
        <Heading centered>{title}</Heading>
        {description ? (
          <Text className="text-center text-sm leading-5 text-ink-soft">{description}</Text>
        ) : null}
        {children}
      </FormScrollView>
    </Sheet>
  );
}

export interface ConfirmOptions {
  title: string;
  description?: string;
  /** What the answer covers, one line each, under the description. */
  points?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  /**
   * What the yes sends to the server: the sheet stays, busy, until the answer is in, and at a refusal, which
   * this says itself (`sendYes`). Not with `onConfirm`, which is for a yes that opens or asks something next.
   */
  send?(): Promise<unknown>;
  /** Runs once the person said yes and the sheet has gone. */
  onConfirm?(): void;
  /** Runs once the person said no (cancel, back, a tap outside, dragged down). */
  onCancel?(): void;
}

/**
 * A question and how far it is. That is kept here and not where it is drawn: what a yes does may
 * build the screens anew (a block goes to the start), and the next `ConfirmHost` goes on with it.
 */
interface Pending extends ConfirmOptions {
  id: number;
  /** What was chosen, told once the sheet has gone. */
  yes: boolean;
  /** Its yes is being sent (`sendYes`). */
  said: { current: boolean };
  /** Its yes is on its way. */
  busy: boolean;
  /** Answered: its sheet is going. */
  closed: boolean;
  /** Where the sheet is drawn: the modal screen it was asked from, if any. */
  host: string | undefined;
  resolve(yes: boolean): void;
}

let pending: Pending[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const changed = () => {
  for (const listener of listeners) listener();
};

/**
 * Asks a `ConfirmDialog` question from anywhere (a handler, a mutation's callback) and tells the
 * answer: `true` once the person said yes and the sheet has gone, `false` otherwise. `onConfirm`
 * and `onCancel` are the same answer as callbacks. Drawn by `ConfirmHost`, over the modal
 * screen it was asked from.
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    pending = [
      ...pending,
      {
        ...options,
        id: nextId++,
        yes: false,
        said: { current: false },
        busy: false,
        closed: false,
        host: currentSheetHost(),
        resolve: (yes) => {
          resolve(yes);
          if (yes) options.onConfirm?.();
          else options.onCancel?.();
        },
      },
    ];
    changed();
  });
}

/**
 * Asks whether what was typed and not sent may go: `true` when it may. Whoever was typing when it was asked and
 * keeps the words goes on where they were: the keyboard is up again, with the caret in its place.
 */
export async function discardsUnsent(): Promise<boolean> {
  const goOn = typingNow();
  const discard = await confirm({
    title: i18n.t("common:unsent.title"),
    confirmLabel: i18n.t("common:unsent.discard"),
    cancelLabel: i18n.t("common:unsent.keep"),
    danger: true,
  });
  if (!discard) goOn?.();
  return discard;
}

/** Tells the answer: what was chosen, unless told otherwise. */
function settle(id: number, answer?: boolean) {
  const entry = pending.find((item) => item.id === id);
  if (!entry) return;
  const yes = answer ?? entry.yes;
  pending = pending.filter((item) => item !== entry);
  changed();
  entry.resolve(yes);
}

function change(id: number, to: Partial<Pick<Pending, "yes" | "busy" | "closed">>) {
  pending = pending.map((item) => (item.id === id ? { ...item, ...to } : item));
  changed();
}

/**
 * Answers every open question with "no": the account they were asked of left, and a yes would act
 * as the next one (`features/session/lifecycle.ts`).
 */
export function withdrawConfirms(): void {
  for (const { id } of pending) settle(id, false);
}

/** The questions `confirm()` is asking now, oldest first (for tests). */
export function pendingConfirms(): readonly ConfirmOptions[] {
  return pending;
}

/** Answers an open `confirm()` question without its sheet, the newest unless told (for tests): one not on its way. */
export function answerConfirm(yes: boolean, which?: number) {
  const question = pending.filter((item) => !item.said.current).at(which ?? -1);
  if (!question) throw new Error("no confirm() is waiting for an answer");
  if (!yes || !question.send) return settle(question.id, yes);
  const { id, said, send } = question;
  const close = () => settle(id, true);
  void sendYes({ said, busy: (busy) => change(id, { busy }), close }, send);
}

/** Forgets every open question unanswered (between tests). */
export function resetConfirms() {
  pending = [];
  changed();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The mounted hosts, the innermost (mounted last) at the end: only it draws. */
let hosts: number[] = [];
let nextHost = 1;

/**
 * Where `confirm()` questions are drawn: in the root layout next to `SheetHost`, and again inside
 * the signed-in account's colours, where that one draws instead.
 */
export function ConfirmHost() {
  const [id] = useState(() => nextHost++);
  useEffect(() => {
    hosts = [...hosts, id];
    changed();
    return () => {
      hosts = hosts.filter((host) => host !== id);
      changed();
    };
  }, [id]);
  const questions = useSyncExternalStore(
    subscribe,
    () => pending,
    () => pending,
  );
  const drawing = useSyncExternalStore(
    subscribe,
    () => hosts.at(-1) === id,
    () => false,
  );
  if (!drawing) return null;
  // One at a time: the next waits for the one before to be answered.
  const first = questions[0];
  return first ? <Question key={first.id} question={first} /> : null;
}

function Question({ question }: { question: Pending }) {
  const { id, send, said, closed } = question;
  const close = () => change(id, { closed: true });
  const stands = useHostStands(question.host);
  // Answered while no host drew it, or its yes left the modal it is over: there is no sheet to see go,
  // and the questions after it would wait for one.
  const [undrawn] = useState(closed);
  const gone = undrawn || (closed && !stands);
  useEffect(() => {
    if (gone) settle(id);
  }, [gone, id]);
  return (
    <SheetHostScope value={question.host}>
      <ConfirmDialog
        open={!closed}
        onOpenChange={(next) => {
          if (!next) close();
        }}
        title={question.title}
        description={question.description}
        confirmLabel={question.confirmLabel}
        cancelLabel={question.cancelLabel}
        danger={question.danger}
        loading={question.busy}
        onConfirm={() => {
          if (closed) return;
          const yes = () => change(id, { yes: true, closed: true });
          if (send) void sendYes({ said, busy: (busy) => change(id, { busy }), close: yes }, send);
          else yes();
        }}
        // The answer is told once the sheet has gone, so a sheet it opens has the screen.
        onDismiss={() => settle(id)}
      >
        {question.points && (
          <View className="gap-1.5">
            {question.points.map((point) => (
              <View key={point} className="flex-row gap-2">
                <Text className="text-sm text-ink-soft">・</Text>
                <Text className="flex-1 text-sm leading-5 text-ink-soft">{point}</Text>
              </View>
            ))}
          </View>
        )}
      </ConfirmDialog>
    </SheetHostScope>
  );
}
