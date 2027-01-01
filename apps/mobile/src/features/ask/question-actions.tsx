import { useQueryClient } from "@tanstack/react-query";
import type { ask } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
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
import { router } from "expo-router";
import { createLucideIcon } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShowOnMap } from "#/features/engagement/show-on-map";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { boxAs, stillActive } from "./data";
import { showAskError } from "./parts";

const ICONS = drawn(createLucideIcon, QUESTION_ICON_SHAPES);

export interface QuestionActions {
  /** Opens the answer screen (the editor, once answered). */
  answer(): void;
  /** Sets the question aside, or back into the inbox. */
  toggleArchive(): void;
  /** Opens the sheet of everything the owner can do with the question. */
  openMenu(): void;
  /** The sheet and the report reasons; render once next to the question. */
  sheets: ReactNode;
}

/**
 * What the owner of a box can do with one question of theirs, wherever it is shown (`questionActions`).
 */
export function useQuestionActions(
  question: ask.Question,
  options: { onDeleted?(): void } = {},
): QuestionActions {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [menu, setMenu] = useState(false);
  const [reporting, setReporting] = useState(false);

  /** As the account in use now; nothing of the answer shows once another is. */
  const change = async (to: QuestionChange) => {
    const { account, client } = boxAs();
    const active = () => stillActive(account);
    try {
      const said = await changeQuestion(queryClient, client, question, to, active);
      if (!said) return;
      say(ASK_ANSWERS, said);
      if (to === "delete") options.onDeleted?.();
    } catch (error) {
      if (active()) showAskError(error);
      return REFUSED;
    }
  };
  const askFirst = (to: ConfirmedAction) =>
    void confirm({
      title: t(`inbox.${CONFIRMED_ACTIONS[to]}.title`),
      description: t(`inbox.${CONFIRMED_ACTIONS[to]}.body`),
      confirmLabel: t(`inbox.${CONFIRMED_ACTIONS[to]}.confirm`),
      danger: true,
      send: () => change(to),
    });

  const answer = () => router.push(`/ask/answer/${question.id}`);
  const act: Record<QuestionActionKey, () => void> = {
    open: () => router.push(`/ask/q/${question.id}`),
    editAnswer: answer,
    deleteAnswer: () => askFirst("deleteAnswer"),
    answer,
    release: () => void change("release"),
    unarchive: () => void change("unarchive"),
    archive: () => void change("archive"),
    block: () => askFirst("block"),
    report: () => setReporting(true),
    delete: () => askFirst("delete"),
  };

  const onMap = useShowOnMap(question.answer && questionSubject(question.id));
  const own = questionActions(question).map((key): SheetAction => {
    const Icon = ICONS[key];
    const destructive = isGraveAction(key);
    return {
      key: `ask-${key}`,
      label: t(`inbox.actions.${key}`),
      icon: <Icon size={20} color={destructive ? colors["word-danger"] : colors.ink} />,
      destructive,
      onPress: act[key],
    };
  });

  const sheets = (
    <>
      <ActionSheet
        visible={menu}
        title={question.text}
        actions={[...onMap, ...own]}
        onClose={() => setMenu(false)}
      />
      <ReportSheet
        subject={reporting ? receivedSubject(question.id) : null}
        label={question.text}
        onClose={() => setReporting(false)}
      />
    </>
  );

  return {
    answer,
    toggleArchive: question.folder === INBOX.archived.folder ? act.unarchive : act.archive,
    openMenu: () => setMenu(true),
    sheets,
  };
}
