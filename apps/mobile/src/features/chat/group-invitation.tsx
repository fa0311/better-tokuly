import { type chat, common } from "@tokuly/api";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Flag } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { UserRow, useNameOf } from "#/components/identity";
import { Page, Row, Section } from "#/components/page";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useRespondToInvite, useVoiceRoom } from "#/features/spaces/data";
import { useTheme } from "#/lib/theme";

/**
 * A group the person was asked into, as the web's: who by, who is in it, who is in its room now, and
 * the answer. Taken, it leads to the group's page.
 */
export function GroupInvitation({ invitation }: { invitation: chat.GroupInvitation }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["spaces", "chat", "engagement"]);
  const { colors } = useTheme();
  const { conversationId, name, emoji, icon, owner, members, memberCount } = invitation;
  const { respond, answering } = useRespondToInvite();
  const [reporting, setReporting] = useState(false);
  // Unread is quiet: who is inside is said beside the names.
  const room = useVoiceRoom(conversationId).data;
  const inside = new Set(room?.inside.map(({ user }) => user?.id));
  const answer = async (accept: boolean) => {
    if (!(await respond(conversationId, accept))) return;
    if (accept) router.replace({ pathname: "/chat/[id]/info", params: { id: conversationId } });
    else router.back();
  };
  return (
    <Page testID="group-invitation">
      <Card className="items-center gap-3 p-4">
        {icon?.url ? (
          <Image
            source={icon.url}
            contentFit="cover"
            style={{ width: 64, height: 64, borderRadius: 18 }}
          />
        ) : (
          <Text className="text-5xl">{emoji || "👥"}</Text>
        )}
        <Text className="text-center text-xl font-black text-ink">{name}</Text>
        <Text className="text-center font-bold text-ink">
          {t("hangout.invitedTitle", { name: nameOf({ user: invitation.invitedBy ?? owner }) })}
        </Text>
        <Text className="text-center text-sm text-ink-soft">{t("hangout.invitedBody")}</Text>
        <View className="flex-row gap-2">
          <Button
            testID="hangout-accept"
            loading={answering === conversationId}
            onPress={() => void answer(true)}
          >
            {t("hangouts.accept")}
          </Button>
          <Button
            testID="hangout-decline"
            variant="ghost"
            disabled={answering === conversationId}
            onPress={() => void answer(false)}
          >
            {t("hangouts.decline")}
          </Button>
        </View>
      </Card>
      <Section title={t("chat:members.title", { count: memberCount })}>
        {members.map((user) => (
          <UserRow
            key={user.id}
            user={user}
            personRole={user.id === owner?.id ? "owner" : undefined}
            detail={inside.has(user.id) ? t("hangout.insideNow") : undefined}
          />
        ))}
      </Section>
      <Section>
        <Row
          testID="invitation-report"
          leading={<Flag size={20} color={colors.ink} />}
          title={t("engagement:report.action")}
          onPress={() => setReporting(true)}
        />
      </Section>
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.SPACE, id: conversationId } : null}
        label={invitation.name}
        onClose={() => setReporting(false)}
      />
    </Page>
  );
}
