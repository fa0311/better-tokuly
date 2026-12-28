import { useQueryClient } from "@tanstack/react-query";
import { type common, social, toDate } from "@tokuly/api";
import { FOLLOW_MUTES, followKeys } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { useWrite } from "#/features/session/use-write";
import { say } from "#/lib/say";
import { useFollowSummary } from "./data";

const { FollowNotifyLevel } = social;

/**
 * What following someone can be tuned with, in the sheet of the button (the web's
 * `FollowingSheet`): being told of what they post, and muting them for a while.
 */
export function FollowPrefs({ user }: { user: common.UserSummary }) {
  const { t, i18n } = useTranslation("follows");
  const queryClient = useQueryClient();
  const summary = useFollowSummary(user.id).data;
  const prefs = summary?.prefs;
  const update = useWrite({
    scope: `follow-prefs:${user.id}`,
    namespace: "follows",
    send: (
      account,
      asked: { muted?: boolean; muteSeconds?: bigint; notifyLevel?: social.FollowNotifyLevel },
    ) => account.api.service(social.FollowService).updateFollowPrefs({ userId: user.id, ...asked }),
    done: (answer, asked) => {
      queryClient.setQueryData<social.FollowSummary | undefined>(
        followKeys.summary(user.id),
        (current) => (current ? { ...current, prefs: answer.prefs } : current),
      );
      if (asked.muted !== undefined)
        say(FRIENDS_ANSWERS, asked.muted ? "toast.muted" : "toast.unmuted");
      void queryClient.invalidateQueries({ queryKey: followKeys.lists });
    },
  });
  const busy = !prefs || update.isPending;
  const until = prefs?.mutedUntil ? toDate(prefs.mutedUntil) : undefined;
  return (
    <View testID="follow-prefs">
      <Text className="px-4 pb-1 text-center text-sm text-ink-soft">{t("sheet.lead")}</Text>
      <SwitchRow
        testID="follow-notify"
        label={t("sheet.notify")}
        hint={t("sheet.notifyHint")}
        value={prefs?.notifyLevel === FollowNotifyLevel.ALL}
        disabled={busy}
        onChange={(on) =>
          update.write({ notifyLevel: on ? FollowNotifyLevel.ALL : FollowNotifyLevel.NONE })
        }
      />
      <View className="gap-2 px-4 py-3">
        <Text className="text-base font-bold text-ink">{t("sheet.mute")}</Text>
        <Text className="text-xs text-ink-soft">{t("sheet.muteHint")}</Text>
        <View className="flex-row flex-wrap items-center gap-2">
          {prefs?.muted ? (
            <>
              <Text testID="follow-muted" className="text-sm font-black text-ink">
                {until
                  ? t("sheet.mutedUntil", {
                      when: until.toLocaleString(i18n.language, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }),
                    })
                  : t("sheet.mutedForever")}
              </Text>
              <Button
                testID="follow-unmute"
                size="sm"
                variant="secondary"
                disabled={busy}
                onPress={() => update.write({ muted: false })}
              >
                {t("sheet.unmute")}
              </Button>
            </>
          ) : (
            FOLLOW_MUTES.map(({ key, seconds }) => (
              <Button
                key={key}
                testID={`follow-mute-${key}`}
                size="sm"
                variant="secondary"
                disabled={busy}
                onPress={() => update.write({ muted: true, muteSeconds: BigInt(seconds) })}
              >
                {t(`sheet.muteFor.${key}`)}
              </Button>
            ))
          )}
        </View>
      </View>
      {summary?.locked && (
        <Text className="px-4 pb-1 text-sm text-ink-soft">{t("sheet.lockedNote")}</Text>
      )}
    </View>
  );
}
