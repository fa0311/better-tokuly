import { useQuery, useQueryClient } from "@tanstack/react-query";
import { community, toMillis } from "@tokuly/api";
import { checkInOpen, communityKeys } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { CHECK_IN_DIGITS, checkInCodeRule } from "@tokuly/core/community/rules";
import { QrCode } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { Sheet } from "#/components/sheet";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { eventClient, NS } from "./data";
import { useStaffWrite } from "./manage/write";

const digitsOnly = (text: string) => text.replace(/\D/g, "");

/** Check-in: the organiser shows a code that changes every minute; whoever is going types it in. */
export function CheckIn({ event }: { event: community.CalendarEvent }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [showing, setShowing] = useState(false);
  const viewer = event.viewer;
  const waits = viewer?.status === community.AttendanceStatus.GOING && !viewer.checkedInAt;
  if (!checkInOpen(event, Date.now()) || !(viewer?.canManage || waits)) return null;
  return (
    <View
      testID="event-check-in"
      className="gap-3 rounded-card bg-surface p-4"
      style={sticker(colors, "sm")}
    >
      <Text accessibilityRole="header" className="text-lg font-black text-ink">
        {t("checkIn.title")}
      </Text>
      {waits && <CodeForm eventId={event.id} />}
      {viewer?.canManage && (
        <Button
          testID="check-in-show"
          variant="secondary"
          icon={<QrCode size={16} color={colors.ink} />}
          onPress={() => setShowing(true)}
        >
          {t("checkIn.show")}
        </Button>
      )}
      <Sheet visible={showing} onClose={() => setShowing(false)}>
        {showing && <Code eventId={event.id} />}
      </Sheet>
    </View>
  );
}

function CodeForm({ eventId }: { eventId: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const send = useStaffWrite(
    `check-in-${eventId}`,
    (account, code: string) =>
      account.api.service(community.CommunityEventService).checkIn({ eventId, code }),
    ({ event: next }) => {
      if (next) queryClient.setQueryData(communityKeys.event(eventId), next);
      void queryClient.invalidateQueries({ queryKey: communityKeys.attendeeLists(eventId) });
      say(COMMUNITY_ANSWERS, "checkIn.welcome");
    },
  );
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await send.send(value.code);
      } catch (error) {
        showRefusal(formApi, error, { CODE_INVALID: "code" }, NS);
      }
    },
  });
  return (
    <View className="gap-1">
      <form.AppField name="code" validators={{ onChange: checkInCodeRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            sends
            testID="check-in-code"
            label={t("checkIn.code")}
            hint={t("checkIn.codeHint")}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            maxLength={CHECK_IN_DIGITS}
            input={digitsOnly}
          />
        )}
      </form.AppField>
      <form.Subscribe selector={(state) => state.values.code.length < CHECK_IN_DIGITS}>
        {(short) => (
          <form.AppForm>
            <form.SubmitButton testID="check-in-send" block disabled={short}>
              {t("checkIn.action")}
            </form.SubmitButton>
          </form.AppForm>
        )}
      </form.Subscribe>
    </View>
  );
}

/** The code on show, and the next one as this one ends. Mounted while the sheet is open. */
function Code({ eventId }: { eventId: string }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const query = useQuery({
    queryKey: ["community", "check-in-code", eventId],
    queryFn: () => eventClient().getCheckInCode({ eventId }),
    staleTime: 0,
    gcTime: 0,
    refetchInterval: ({ state }) => {
      const expires = state.data?.expiresAt;
      return expires ? Math.max(1000, toMillis(expires) - Date.now() + 500) : 15_000;
    },
  });
  return (
    <View className="items-center gap-4 px-2 pb-4">
      <Text accessibilityRole="header" className="text-center text-xl font-black text-ink">
        {t("checkIn.showTitle")}
      </Text>
      <Text className="text-center text-sm leading-5 text-ink-soft">{t("checkIn.showBody")}</Text>
      {query.error ? (
        <Text className="text-center text-sm font-bold text-danger">
          {errorMessage(query.error, { namespace: NS })}
        </Text>
      ) : (
        <Text
          testID="check-in-shown-code"
          accessibilityLabel={`${t("checkIn.code")} ${query.data?.code ?? ""}`}
          className="overflow-hidden rounded-card bg-lime px-8 py-6 text-center font-black text-5xl"
          style={{
            ...sticker(colors, "sm"),
            color: INK_ON_BRIGHT,
            letterSpacing: 8,
            fontVariant: ["tabular-nums"],
          }}
        >
          {query.data?.code ?? "······"}
        </Text>
      )}
    </View>
  );
}
