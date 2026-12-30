import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import i18n from "#/lib/i18n";
import { Button } from "./button";
import { typingNow } from "./keyboard";
import { FormScrollView } from "./reveal";
import { currentSheetHost, Sheet, SheetHostScope } from "./sheet";

/**
 * Asks before doing something that cannot be undone (or costs coins), as the web's
 * `ConfirmDialog`: a sheet with what is asked, a line on what follows, and two buttons. The
 * caller owns `open` and closes it when `onConfirm` has finished; while `loading`, nothing else
 * closes it. For a question asked from a handler, `confirm()` below is shorter.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  danger,
  loading,
  confirmDisabled,
  onConfirm,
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
  onConfirm(): void;
  /** After the sheet has finished closing (what opens next waits for it). */
  onDismiss?(): void;
  /** Extra content between the description and the buttons (a summary, a reason field). */
  children?: ReactNode;
  testID?: string;
}) {
  const { t } = useTranslation("common");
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
          <View className="flex-row items-center gap-3">
            <View className="flex-1">
              <Button
                variant="secondary"
                block
                wrap
                disabled={loading}
                onPress={() => onOpenChange(false)}
                testID={`${testID}-cancel`}
              >
                {cancelLabel ?? t("actions.cancel")}
              </Button>
            </View>
            <View className="flex-1">
              <Button
                variant={danger ? "danger" : "primary"}
                block
                wrap
                loading={loading}
                disabled={confirmDisabled}
                onPress={onConfirm}
                testID={`${testID}-ok`}
              >
                {confirmLabel}
              </Button>
            </View>
          </View>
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
  /** Runs once the person said yes and the sheet has gone. */
  onConfirm?(): void;
  /** Runs once the person said no (cancel, back, a tap outside, dragged down). */
  onCancel?(): void;
}

interface Pending extends ConfirmOptions {
  id: number;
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

function settle(id: number, yes: boolean) {
  const entry = pending.find((item) => item.id === id);
  if (!entry) return;
  pending = pending.filter((item) => item !== entry);
  changed();
  entry.resolve(yes);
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

/** Answers an open `confirm()` question without its sheet, the newest unless told (for tests). */
export function answerConfirm(yes: boolean, which = pending.length - 1) {
  const question = pending[which];
  if (!question) throw new Error("no confirm() is waiting for an answer");
  settle(question.id, yes);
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
  const said = useRef(false);
  const [open, setOpen] = useState(true);
  return (
    <SheetHostScope value={question.host}>
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => {
          if (!next) setOpen(false);
        }}
        title={question.title}
        description={question.description}
        confirmLabel={question.confirmLabel}
        cancelLabel={question.cancelLabel}
        danger={question.danger}
        onConfirm={() => {
          if (said.current) return;
          said.current = true;
          setOpen(false);
        }}
        // The answer is told once the sheet has gone, so a sheet it opens has the screen.
        onDismiss={() => settle(question.id, said.current)}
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
