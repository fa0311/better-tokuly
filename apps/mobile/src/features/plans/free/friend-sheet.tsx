import { useQueryClient } from "@tanstack/react-query";
import type { plans } from "@tokuly/api";
import { nameOf, type PlanDraft } from "@tokuly/core/plans";
import { router } from "expo-router";
import { CalendarPlus, MapPin, MessageCircle } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Avatar } from "#/components/avatar";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { useNow } from "#/features/map/clock";
import { useTheme } from "#/lib/theme";
import { usePlanZone } from "../data";
import { setPlanDraft } from "../draft";
import { openChatWith } from "./chat";
import { useAnswerFree, useFreeAlerts } from "./data";
import { draftFromStatus, expiryText, whenText } from "./model";

/**
 * A friend's status up close: when, their note and area, "あそぼ!" with a
 * message, and from there a chat or a plan for the two. The switch below
 * says whether to hear when they are free next time.
 */
export function FreeFriendSheet({
  status,
  onClose,
}: {
  status: plans.FreeStatus | null;
  onClose(): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const now = useNow();
  const queryClient = useQueryClient();
  const answer = useAnswerFree();
  const alerts = useFreeAlerts();
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [opening, setOpening] = useState(false);
  const user = status?.user;
  const alerted = user ? alerts.users.some((other) => other.id === user.id) : false;

  const close = () => {
    setMessage("");
    setDraft(null);
    onClose();
  };
  const plan = () => {
    if (!status) return;
    setPlanDraft(draft ?? draftFromStatus(status, now));
    close();
    router.push("/plans/new");
  };
  const chat = async () => {
    if (!user) return;
    setOpening(true);
    try {
      if (await openChatWith(queryClient, user.id)) close();
    } finally {
      setOpening(false);
    }
  };

  return (
    <Sheet visible={status !== null} onClose={close} testID="free-friend">
      {status && user && (
        <View className="gap-3 px-3 pt-1">
          <View className="flex-row items-center gap-3">
            <Avatar user={user} size="lg" />
            <View className="flex-1">
              <Text numberOfLines={1} className="text-xl font-black text-ink">
                {t("free.friend.title", { name: nameOf(user) })}
              </Text>
              <Text className="text-sm font-bold text-brand">
                {whenText(status, now, i18n.language, zone, t)}
              </Text>
            </View>
          </View>
          {status.note !== "" && (
            <Text className="text-lg font-bold text-ink">「{status.note}」</Text>
          )}
          {status.areaName !== "" && (
            <View className="flex-row items-center gap-1.5">
              <MapPin size={16} color={colors["ink-soft"]} />
              <Text className="text-sm font-bold text-ink-soft">{status.areaName}</Text>
            </View>
          )}
          <Text className="text-xs font-bold text-ink-faint">
            {expiryText(status, now, i18n.language, t)}
          </Text>

          {status.answeredByMe && (
            <Text testID="free-friend-answered" className="text-sm font-black text-ink">
              ✓ {t("free.friend.answered")}
            </Text>
          )}
          <TextField
            testID="free-friend-message"
            label={t("free.friend.message")}
            placeholder={t("free.friend.messagePlaceholder")}
            value={message}
            maxLength={100}
            onChangeText={setMessage}
          />
          <Button
            testID="free-friend-asobo"
            variant="lime"
            size="lg"
            block
            loading={answer.isPending}
            onPress={() =>
              answer.mutate(
                { status, message },
                {
                  onSuccess: (response) => {
                    setMessage("");
                    if (response.planDraft) setDraft(response.planDraft);
                  },
                },
              )
            }
          >
            {status.answeredByMe ? t("free.friend.again") : t("free.asobo")}
          </Button>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Button
                testID="free-friend-chat"
                variant="secondary"
                block
                loading={opening}
                icon={<MessageCircle size={18} color={colors.ink} />}
                onPress={() => void chat()}
              >
                {t("free.friend.chat")}
              </Button>
            </View>
            <View className="flex-1">
              <Button
                testID="free-friend-plan"
                variant="secondary"
                block
                icon={<CalendarPlus size={18} color={colors.ink} />}
                onPress={plan}
              >
                {t("free.friend.plan")}
              </Button>
            </View>
          </View>
          <View className="overflow-hidden rounded-card bg-surface-2">
            <SwitchRow
              testID="free-friend-alert"
              label={t("free.alerts.toggle")}
              hint={t("free.alerts.toggleHint", { name: nameOf(user) })}
              value={alerted}
              onChange={(enabled) => alerts.set.mutate({ userIds: [user.id], enabled })}
            />
          </View>
        </View>
      )}
    </Sheet>
  );
}
