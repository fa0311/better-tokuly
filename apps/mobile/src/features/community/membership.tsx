import { useQueryClient } from "@tanstack/react-query";
import { community, toMillis } from "@tokuly/api";
import { BELONGED, REFUSED } from "@tokuly/core/actions";
import {
  goneOnceLeft,
  isStaff,
  mayLeave,
  refreshMembership,
  storeCommunity,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { JOIN_ANSWER_MAX, joinAnswerRule } from "@tokuly/core/community/rules";
import { draftKey } from "@tokuly/core/drafts";
import { router } from "expo-router";
import { NavigationContext } from "expo-router/react-navigation";
import { Bell } from "lucide-react-native";
import { type ReactNode, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { confirm } from "#/components/confirm";
import { useAppForm } from "#/components/form";
import { Notice } from "#/components/notice";
import { RelationButton } from "#/components/relation-button";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { loadDraft, saveDraft } from "#/features/session/drafts";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asAccount, boardClient, communityClient, NS } from "./data";
import { useWhen } from "./parts";

const S = community.MembershipStatus;
const L = community.NotificationLevel;

const LEVELS = [
  { level: L.ALL, key: "all" },
  { level: L.MENTIONS, key: "mentions" },
  { level: L.NONE, key: "none" },
] as const;

/** Shows a refusal of the server in the app's language. */
const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** One write as the caller, and what follows from its answer while they are still signed in. */
function useWrite(c: community.Community) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const run = async <T,>(send: () => Promise<T>, then?: (answer: T) => void) => {
    setBusy(true);
    try {
      const answer = await asAccount(send);
      if (answer !== undefined) then?.(answer);
    } catch (error) {
      complain(error);
      return REFUSED;
    } finally {
      setBusy(false);
      refreshMembership(queryClient, c.id);
    }
  };
  return { busy, run };
}

/** Takes a request to join back, at once: its row says what the press does. */
export function useWithdraw(c: community.Community) {
  const { busy, run } = useWrite(c);
  const withdraw = () =>
    run(
      () => communityClient().cancelJoinRequest({ communityId: c.id }),
      () => say(COMMUNITY_ANSWERS, "join.cancelled"),
    );
  return { busy, withdraw };
}

/**
 * Joining a community, wherever it is offered (its page, a plan of it): one press joins an open
 * one, asks to join the others, and takes a request back (asked first). Render `sheet` once.
 */
export function useJoin(c: community.Community): {
  press(): void;
  busy: boolean;
  /** A request is on its way: pressing takes it back. */
  requested: boolean;
  sheet: ReactNode;
} {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const { busy: joining, run } = useWrite(c);
  const { busy: withdrawing, withdraw } = useWithdraw(c);
  const [asking, setAsking] = useState(false);
  const join = (answers: string[] = []) =>
    run(
      () => communityClient().joinCommunity({ communityId: c.id, answers }),
      ({ status: now, community: joined }) => {
        if (joined) storeCommunity(queryClient, joined);
        for (const question of c.joinQuestions) saveDraft(draftKey.joining(c.id, question), "");
        setAsking(false);
        say(COMMUNITY_ANSWERS, now === S.MEMBER ? "join.welcome" : "join.requested");
      },
    );
  const takeBack = () =>
    void confirm({
      title: t("join.cancelTitle"),
      description: t("join.cancelBody", { name: c.name }),
      confirmLabel: t("join.cancelConfirm"),
      cancelLabel: t("cancel"),
      send: withdraw,
    });
  return {
    busy: joining || withdrawing,
    requested: c.viewer?.status === S.REQUESTED,
    press: () => {
      if (c.viewer?.status === S.REQUESTED) takeBack();
      else if (c.visibility === community.CommunityVisibility.PUBLIC) void join();
      else setAsking(true);
    },
    sheet: (
      <JoinRequestSheet
        community={c}
        visible={asking}
        onSend={join}
        onClose={() => setAsking(false)}
      />
    ),
  };
}

/**
 * 参加 / 参加を申請 / 申請中 / 参加中, the shared `RelationButton`: join (or
 * ask to), take a request back (asked first), or, once in, choose what one is
 * notified about and leave.
 */
export function MembershipButton({
  community: c,
  block,
}: {
  community: community.Community;
  /** The page's main action: as wide as its place. */
  block?: boolean;
}) {
  const { t } = useTranslation(NS);
  const when = useWhen();
  const { colors } = useTheme();
  const { busy, run } = useWrite(c);
  const joining = useJoin(c);
  const navigation = useContext(NavigationContext);
  const status = c.viewer?.status ?? S.NONE;

  const setLevel = (level: community.NotificationLevel) =>
    run(() => communityClient().updateMembership({ communityId: c.id, notificationLevel: level }));

  const leave = () =>
    void confirm({
      title: t("common:people.leaveTitle", { name: c.name }),
      description:
        c.visibility === community.CommunityVisibility.PUBLIC
          ? t("leave.body")
          : t("leave.bodyClosed"),
      confirmLabel: t("common:people.leave"),
      cancelLabel: t("cancel"),
      danger: true,
      send: () =>
        run(
          () => communityClient().leaveCommunity({ communityId: c.id }),
          () => {
            say(COMMUNITY_ANSWERS, "common:people.left");
            if (goneOnceLeft(c) && (navigation?.isFocused() ?? true))
              router.dismissTo(BELONGED.community.list);
          },
        ),
    });

  if (status === S.BANNED) {
    const until = c.viewer?.banExpiresAt;
    return (
      <Notice testID="community-banned" tone="danger" title={t("ban.you")}>
        {[
          c.viewer?.banReason ? t("ban.reason", { reason: c.viewer.banReason }) : "",
          until ? t("ban.until", { time: when(toMillis(until)) }) : t("ban.forever"),
        ]
          .filter(Boolean)
          .join("\n")}
      </Notice>
    );
  }

  if (status === S.REQUESTED)
    return (
      <RelationButton
        testID="community-cancel-request"
        kind="join"
        state="requested"
        block={block}
        loading={joining.busy}
        onPress={joining.press}
      />
    );

  if (status !== S.MEMBER) {
    const open = c.visibility === community.CommunityVisibility.PUBLIC;
    return (
      <>
        <RelationButton
          testID="community-join"
          kind="join"
          state="none"
          reverse={!open}
          block={block}
          loading={joining.busy}
          onPress={joining.press}
        />
        {joining.sheet}
      </>
    );
  }

  const level = c.viewer?.notificationLevel ?? L.ALL;
  return (
    <RelationButton
      testID="community-joined"
      kind="join"
      state="active"
      block={block}
      loading={busy}
      actionsTitle={c.name}
      actionsHeader={
        <View className="flex-row items-center gap-2 px-4 pb-2">
          <Bell size={14} color={colors["ink-soft"]} />
          <Text className="flex-1 text-xs text-ink-soft">
            {t(`notify.${LEVELS.find((each) => each.level === level)?.key ?? "all"}Hint`)}
          </Text>
        </View>
      }
      actions={[
        ...LEVELS.map(({ level: each, key }) => ({
          key: `notify-${key}`,
          label: `${each === level ? "✓ " : ""}${t("notify.level")}: ${t(`notify.${key}`)}`,
          onPress: () => void setLevel(each),
        })),
        {
          key: "read-all",
          label: t("read.all"),
          onPress: () =>
            void run(
              () => boardClient().markRead({ target: { case: "communityId", value: c.id } }),
              () => say(COMMUNITY_ANSWERS, "read.done"),
            ),
        },
        ...(isStaff(c)
          ? [
              {
                key: "manage",
                label: t("manage.title"),
                onPress: () => router.push(`/g/${c.handle}/manage`),
              },
            ]
          : []),
        ...(mayLeave(c)
          ? [{ key: "leave", label: t("common:people.leave"), destructive: true, onPress: leave }]
          : []),
      ]}
    />
  );
}

/** Asking to join a community that takes requests: its questions, each answered. */
function JoinRequestSheet({
  community: c,
  visible,
  onSend,
  onClose,
}: {
  community: community.Community;
  visible: boolean;
  /** Says a refusal itself: none is about one of the answers. */
  onSend(answers: string[]): Promise<unknown>;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const form = useAppForm({
    defaultValues: { answers: c.joinQuestions.map(() => "") },
    onSubmit: ({ value }) => onSend(value.answers.map((answer) => answer.trim())),
  });
  // An answer is kept until it is sent, each under its question: every opening has them.
  useEffect(() => {
    if (!visible) return;
    const kept = c.joinQuestions.map((question) => loadDraft(draftKey.joining(c.id, question)));
    form.reset({ answers: kept }, { keepDefaultValues: true });
  }, [visible]);
  return (
    <Sheet visible={visible} onClose={onClose} testID="join-request-sheet">
      <View className="flex-shrink px-2 pt-1">
        <FormScrollView
          contentContainerClassName="gap-3 pb-2"
          footer={
            <form.AppForm>
              <form.SubmitButton testID="join-request-send">{t("join.send")}</form.SubmitButton>
            </form.AppForm>
          }
        >
          <Heading>{t("join.requestTitle", { name: c.name })}</Heading>
          <Text className="text-sm text-ink-soft">{t("join.requestBody")}</Text>
          {c.joinQuestions.map((question, index) => (
            <form.AppField
              key={question}
              name={`answers[${index}]`}
              validators={{ onChange: joinAnswerRule }}
              listeners={{
                onChange: ({ value }) => saveDraft(draftKey.joining(c.id, question), value),
              }}
            >
              {(field) => (
                <field.TextField
                  namespace={NS}
                  testID={`join-answer-${index}`}
                  label={question}
                  maxLength={JOIN_ANSWER_MAX}
                  multiline
                  passing
                />
              )}
            </form.AppField>
          ))}
        </FormScrollView>
      </View>
    </Sheet>
  );
}
