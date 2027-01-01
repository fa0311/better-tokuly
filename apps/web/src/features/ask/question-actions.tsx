import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { ask } from "@tokuly/api";
import {
  CONFIRMED_ACTIONS,
  type ConfirmedAction,
  changeQuestion,
  INBOX,
  isGraveAction,
  type QuestionActionKey,
  type QuestionChange,
  questionActions,
  questionSubject,
  receivedSubject,
} from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { QUESTION_ICON_SHAPES } from "@tokuly/core/ask/icons";
import { drawn } from "@tokuly/core/icons";
import { createLucideIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ConfirmDialog } from "#/components/ui/confirm";
import type { MenuAction } from "#/components/ui/menu";
import { ReportDialog, useShowOnMap } from "#/features/engagement";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { AnswerComposer } from "./answer-composer";
import { boxClient } from "./api";
import { toastError } from "./parts";

const ICONS = drawn(createLucideIcon, QUESTION_ICON_SHAPES);
const CONFIRMED = Object.keys(CONFIRMED_ACTIONS) as ConfirmedAction[];

export interface QuestionActions {
  /** Opens the answer composer (or the editor, once answered). */
  answer(): void;
  /** Sets the question aside, or brings it back from the archive. */
  toggleArchive(): void;
  /** Everything the owner can do with this question, for a menu. */
  menu: MenuAction[];
  /** The composer and the confirmations; render it once next to the menu. */
  dialogs: ReactNode;
}

/**
 * What the owner of a box can do with one question of theirs, wherever it is shown (`questionActions`).
 */
export function useQuestionActions(
  question: ask.Question,
  options: {
    /** Called after the question was deleted (a page showing only it goes elsewhere). */ onDeleted?(): void;
  } = {},
): QuestionActions {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<"answer" | "report" | ConfirmedAction | null>(null);
  const close = () => setDialog(null);
  const { mutate: change, mutateAsync: changed } = useMutation({
    mutationFn: (to: QuestionChange) => changeQuestion(queryClient, boxClient(), question, to),
    onSuccess: (said, to) => {
      if (said) say(ASK_ANSWERS, said);
      if (to === "delete") options.onDeleted?.();
    },
    onError: toastError,
  });

  const answer = () => setDialog("answer");
  const act: Record<QuestionActionKey, () => void> = {
    open: () => void navigate({ to: "/ask/q/$questionId", params: { questionId: question.id } }),
    editAnswer: answer,
    deleteAnswer: () => setDialog("deleteAnswer"),
    answer,
    release: () => change("release"),
    unarchive: () => change("unarchive"),
    archive: () => change("archive"),
    block: () => setDialog("block"),
    report: () => setDialog("report"),
    delete: () => setDialog("delete"),
  };

  const onMap = useShowOnMap(question.answer && questionSubject(question.id));
  const own = questionActions(question).map((key): MenuAction => {
    const Icon = ICONS[key];
    return {
      id: key,
      label: t(`inbox.actions.${key}`),
      icon: <Icon />,
      danger: isGraveAction(key),
      onSelect: act[key],
    };
  });

  const menu = [...onMap, ...own];

  const dialogs = (
    <>
      {dialog === "answer" && <AnswerComposer question={question} onClose={close} />}
      {CONFIRMED.map((key) => (
        <ConfirmDialog
          key={key}
          open={dialog === key}
          onOpenChange={close}
          title={t(`inbox.${CONFIRMED_ACTIONS[key]}.title`)}
          description={t(`inbox.${CONFIRMED_ACTIONS[key]}.body`)}
          confirmLabel={t(`inbox.${CONFIRMED_ACTIONS[key]}.confirm`)}
          danger
          send={() => changed(key)}
        />
      ))}
      <ReportDialog
        subject={receivedSubject(question.id)}
        open={dialog === "report"}
        onOpenChange={(open) => !open && close()}
        label={question.text}
      />
    </>
  );

  return { answer, toggleArchive: archived(question) ? act.unarchive : act.archive, menu, dialogs };
}

const archived = ({ folder }: ask.Question) => folder === INBOX.archived.folder;
