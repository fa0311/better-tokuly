import type { plans } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { quoted } from "@tokuly/core/format";
import { freeAreaPath } from "@tokuly/core/map";
import { draftFromFreeStatus, freeExpiry, freeWhen, type PlanDraft } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { FREE_ANSWER_MAX, freeAnswerRule } from "@tokuly/core/plans/rules";
import { router } from "expo-router";
import { CalendarPlus, MapPin, MessageCircle } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { sentFields, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { UserFace, useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { messageFriend } from "#/features/friends/message";
import { hrefOf } from "#/features/navigation/destinations";
import { openHref } from "#/features/navigation/tabs-under";
import { useNow } from "#/lib/clock";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { usePlanZone } from "../data";
import { setPlanDraft } from "../draft";
import { useAnswerFree, useFreeAlerts } from "./data";

/** To the new-plan screen with this friend invited, and the day and place their status gave. */
export function planWith(user: { id: string }, draft?: PlanDraft) {
  if (draft) setPlanDraft(draft);
  router.push(`/plans/new?invite=${encodeURIComponent(user.id)}`);
}

/**
 * A friend's status up close: what they wrote, until when, and what to do about it: "あそぼ！"
 * with a few words, a chat, or a plan for the two. Mounted for one status (`key`).
 */
export function FreeFriendSheet({
  status,
  draft,
  onClose,
}: {
  status: plans.FreeStatus;
  /** The plan the server prepared when "あそぼ！" was answered a moment ago. */
  draft?: PlanDraft;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const now = useNow(15_000);
  const answer = useAnswerFree();
  // Unread is quiet: the switch of an extra waits; the screen of ひま says it, with another try.
  const alerts = useFreeAlerts();
  const [answered, setAnswered] = useState(draft);
  const form = useAppForm({
    defaultValues: { message: "" },
    onSubmit: ({ value, formApi }) =>
      answer.mutateAsync({ status, message: value.message }).then(
        (response) => {
          if (!response) return;
          setAnswered(response.planDraft);
          sentFields(formApi, value, ["message"]);
          say(PLANS_ANSWERS, "free.sent", { name: nameOf({ user: status.user }) });
        },
        // Said in a toast by the answer itself.
        () => undefined,
      ),
  });
  const { user } = status;
  if (!user) return null;
  const name = nameOf({ user });
  // By the name they gave it; a rough area opens on the map.
  const area = freeAreaPath(status);
  const where = status.areaName || (area && t("map:actions.showOnMap"));

  return (
    <Sheet visible onClose={onClose} testID="free-friend-sheet">
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1">
        <View className="flex-row items-center gap-3">
          <UserFace user={user} size="lg" link={false} outlined />
          <View className="min-w-0 flex-1">
            <Heading>{t("free.friend.title", { name })}</Heading>
            <Text className="font-bold text-ink">{freeWhen(i18n, status, zone, now)}</Text>
            <Text className="text-sm font-bold text-ink-soft">
              ⏳ {freeExpiry(i18n, status, now)}
            </Text>
            {where ? (
              <Pressable
                testID="free-area"
                disabled={!area}
                accessibilityRole={area ? "link" : undefined}
                hitSlop={8}
                onPress={() => {
                  if (!area) return;
                  onClose();
                  openHref(hrefOf(area));
                }}
                className="flex-row items-start gap-1 active:opacity-70"
              >
                <MapPin size={14} color={colors["ink-soft"]} style={{ marginTop: 3 }} />
                <Text
                  className={`shrink text-sm font-bold text-ink-soft ${area ? "underline" : ""}`}
                >
                  {where}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
        {status.note ? (
          <Text className="rounded-2xl bg-sun px-4 py-3 font-bold" style={{ color: INK_ON_BRIGHT }}>
            {quoted(i18n.language, status.note)}
          </Text>
        ) : null}
        <View className="gap-2">
          <form.AppField name="message" validators={{ onChange: freeAnswerRule }}>
            {(field) => (
              <field.TextField
                namespace="plans"
                testID="free-message"
                label={t("free.friend.message")}
                placeholder={t("free.friend.messagePlaceholder")}
                maxLength={FREE_ANSWER_MAX}
              />
            )}
          </form.AppField>
          <form.AppForm>
            <form.SubmitButton testID="free-send" variant="lime" block>
              {status.answeredByMe ? t("free.friend.again") : t("free.asobo")}
            </form.SubmitButton>
          </form.AppForm>
          {/* Its room is there before it: what stands under it is not pushed down by the answer. */}
          <View
            style={{ opacity: status.answeredByMe ? 1 : 0 }}
            accessibilityElementsHidden={!status.answeredByMe}
            importantForAccessibility={status.answeredByMe ? "auto" : "no-hide-descendants"}
          >
            <Text className="px-1 text-sm font-bold text-success">
              ✓ {t("free.friend.answered")}
            </Text>
          </View>
        </View>
        <View className="flex-row gap-2">
          {messageTo(user, status.reach, "app") && (
            <View className="flex-1">
              <Button
                testID="free-chat"
                variant="secondary"
                block
                icon={<MessageCircle size={16} color={colors.ink} />}
                onPress={() => {
                  onClose();
                  void messageFriend(user.id);
                }}
              >
                {t("free.friend.chat")}
              </Button>
            </View>
          )}
          <View className="flex-1">
            <Button
              testID="free-make-plan"
              block
              icon={<CalendarPlus size={16} color={colors["on-brand"]} />}
              onPress={() => {
                onClose();
                planWith(user, answered ?? draftFromFreeStatus(status, now));
              }}
            >
              {t("free.friend.plan")}
            </Button>
          </View>
        </View>
        <Section onSheet>
          <SwitchRow
            testID="free-alert"
            label={t("free.alerts.toggle")}
            hint={t("free.alerts.toggleHint", { name })}
            value={alerts.users.some((other) => other.id === user.id)}
            disabled={!alerts.query.data || alerts.set.isPending}
            onChange={(enabled) => alerts.set.mutate({ userIds: [user.id], enabled })}
          />
        </Section>
      </FormScrollView>
    </Sheet>
  );
}
