import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { community, toMillis } from "@tokuly/api";
import { BELONGED, REFUSED } from "@tokuly/core/actions";
import {
  communityKeys,
  goneOnceLeft,
  inviteCodeOf,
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
import { Bell, CheckCheck, DoorOpen, Settings2 } from "lucide-react-native";
import { type ReactNode, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import * as v from "valibot";
import { Heading } from "#/components/block";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { reasonOf, showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Notice } from "#/components/notice";
import { Section } from "#/components/page";
import { RelationButton } from "#/components/relation-button";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { SteadyText } from "#/components/steady-text";
import { Field } from "#/components/text-field";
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
  { value: L.ALL, key: "all" },
  { value: L.MENTIONS, key: "mentions" },
  { value: L.NONE, key: "none" },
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
  const joined = ({ status: now, community: next }: community.JoinCommunityResponse) => {
    if (next) storeCommunity(queryClient, next);
    for (const question of c.joinQuestions) saveDraft(draftKey.joining(c.id, question), "");
    setAsking(false);
    say(COMMUNITY_ANSWERS, now === S.MEMBER ? "join.welcome" : "join.requested");
  };
  const join = () => run(() => communityClient().joinCommunity({ communityId: c.id }), joined);
  /** From the sheet, which says a refusal at its field. */
  const ask = async (answers: string[], inviteCode: string) => {
    const answer = await asAccount(() =>
      communityClient().joinCommunity({ communityId: c.id, answers, inviteCode }),
    );
    if (answer) joined(answer);
    refreshMembership(queryClient, c.id);
  };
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
        onSend={ask}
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

  const [settings, setSettings] = useState(false);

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

  return (
    <>
      <RelationButton
        testID="community-joined"
        kind="join"
        state="active"
        block={block}
        loading={busy}
        actionsTitle={c.name}
        actions={[
          {
            key: "notify",
            label: t("notify.title"),
            icon: <Bell size={20} color={colors.ink} />,
            onPress: () => setSettings(true),
          },
          {
            key: "read-all",
            label: t("read.all"),
            icon: <CheckCheck size={20} color={colors.ink} />,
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
                  icon: <Settings2 size={20} color={colors.ink} />,
                  onPress: () => router.push(`/g/${c.handle}/manage`),
                },
              ]
            : []),
          ...(mayLeave(c)
            ? [
                {
                  key: "leave",
                  label: t("common:people.leave"),
                  icon: <DoorOpen size={20} color={colors["word-danger"]} />,
                  destructive: true,
                  onPress: leave,
                },
              ]
            : []),
        ]}
      />
      <MembershipSettings community={c} visible={settings} onClose={() => setSettings(false)} />
    </>
  );
}

/** The member's own settings here: what they are notified about, whether the membership shows on their profile. */
function MembershipSettings({
  community: c,
  visible,
  onClose,
}: {
  community: community.Community;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: (change: {
      notificationLevel?: community.NotificationLevel;
      showOnProfile?: boolean;
    }) => asAccount(() => communityClient().updateMembership({ communityId: c.id, ...change })),
    onSuccess: (answer) => {
      if (answer?.viewer) storeCommunity(queryClient, { ...c, viewer: answer.viewer });
      void queryClient.invalidateQueries({ queryKey: communityKeys.my });
    },
    onError: complain,
  });
  // What was just chosen shows at once, and goes back if it is refused.
  const asked = update.isPending ? update.variables : undefined;
  const level = asked?.notificationLevel ?? (c.viewer?.notificationLevel || L.ALL);
  return (
    <Sheet visible={visible} onClose={onClose} testID="membership-settings">
      <View className="gap-4 px-2 pt-1 pb-2">
        <Heading centered>{t("notify.title")}</Heading>
        <Field label={t("notify.level")}>
          <ChoiceChips
            wrap
            testID="notify"
            label={t("notify.level")}
            options={LEVELS.map(({ value, key }) => ({ value, label: t(`notify.${key}`) }))}
            value={level}
            onChange={(notificationLevel) => update.mutate({ notificationLevel })}
          />
          <SteadyText
            testID="notify-means"
            others={LEVELS.map(({ key }) => t(`notify.${key}Hint`))}
            className="px-1 text-sm text-ink-soft"
          >
            {t(`notify.${LEVELS.find(({ value }) => value === level)?.key ?? "all"}Hint`)}
          </SteadyText>
        </Field>
        {c.visibility === community.CommunityVisibility.PUBLIC && (
          <Section onSheet>
            <SwitchRow
              testID="notify-show-on-profile"
              label={t("notify.showOnProfile")}
              hint={t("notify.showOnProfileHint")}
              value={asked?.showOnProfile ?? c.viewer?.showOnProfile ?? false}
              onChange={(showOnProfile) => update.mutate({ showOnProfile })}
            />
          </Section>
        )}
      </View>
    </Sheet>
  );
}

/** Asking to join a community that takes requests: its questions, or an invite code that lets one straight in. */
function JoinRequestSheet({
  community: c,
  visible,
  onSend,
  onClose,
}: {
  community: community.Community;
  visible: boolean;
  /** Rejects when it is refused. */
  onSend(answers: string[], inviteCode: string): Promise<unknown>;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const form = useAppForm({
    defaultValues: { answers: c.joinQuestions.map(() => ""), code: "" },
    onSubmit: async ({ value, formApi }) => {
      const inviteCode = inviteCodeOf(value.code);
      const answers = inviteCode ? [] : value.answers.map((answer) => answer.trim());
      try {
        await onSend(answers, inviteCode);
      } catch (error) {
        showRefusal(formApi, error, inviteCode ? { INVITE_INVALID: "code" } : {}, NS);
      }
    },
  });
  const withCode = useStore(form.store, (state) => inviteCodeOf(state.values.code) !== "");
  // An answer is kept until it is sent, each under its question: every opening has them.
  useEffect(() => {
    if (!visible) return;
    const kept = c.joinQuestions.map((question) => loadDraft(draftKey.joining(c.id, question)));
    form.reset({ answers: kept, code: "" }, { keepDefaultValues: true });
  }, [visible]);
  return (
    <Sheet visible={visible} onClose={onClose} testID="join-request-sheet">
      <View className="flex-shrink px-2 pt-1">
        <FormScrollView
          contentContainerClassName="gap-3 pb-2"
          footer={
            <form.AppForm>
              <form.SubmitButton testID="join-request-send">
                {t(withCode ? "join.withCode" : "join.send")}
              </form.SubmitButton>
            </form.AppForm>
          }
        >
          <Heading>{t("join.requestTitle", { name: c.name })}</Heading>
          <Text className="text-sm text-ink-soft">{t("join.requestBody")}</Text>
          {c.joinQuestions.map((question, index) => (
            <form.AppField
              key={question}
              name={`answers[${index}]`}
              validators={{
                onChangeListenTo: ["code"],
                // A code lets one in without the answers.
                onChange: ({ value, fieldApi }) =>
                  inviteCodeOf(fieldApi.form.state.values.code)
                    ? undefined
                    : reasonOf(joinAnswerRule, value),
              }}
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
                  editable={!withCode}
                  multiline
                  passing
                />
              )}
            </form.AppField>
          ))}
          <form.AppField name="code" validators={{ onChange: v.string() }}>
            {(field) => (
              <field.TextField
                kind="key"
                namespace={NS}
                testID="join-code"
                label={t("join.codeLabel")}
                hint={t("join.codeHint")}
              />
            )}
          </form.AppField>
        </FormScrollView>
      </View>
    </Sheet>
  );
}
