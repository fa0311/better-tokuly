import { useQuery } from "@tanstack/react-query";
import { toDate } from "@tokuly/api";
import { schoolQueries } from "@tokuly/core/school";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { UserFace, useNameOf } from "#/components/identity";
import { NotRead, notRead, Skeleton } from "#/components/page";
import { NS, studyClient, useAccountTimeZone } from "./data";

/** もらった「がんばれ！」: who cheered during a study session, and when. */
export function Cheers({ sessionId }: { sessionId: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const zone = useAccountTimeZone();
  const cheers = useQuery(schoolQueries.cheers(studyClient, sessionId));
  if (notRead(cheers))
    return (
      <NotRead
        query={cheers}
        compact
        namespace={NS}
        testID="cheers-failed"
        loading={<Skeleton className="h-14 w-full" />}
      />
    );
  const list = cheers.data ?? [];
  if (list.length === 0)
    return <Text className="text-sm text-ink-soft">{t("study.noCheers")}</Text>;
  return (
    <View testID="cheers" accessibilityLabel={t("study.cheersTitle")} className="gap-2">
      {list.map((cheer) => (
        <View key={cheer.id} className="flex-row items-center gap-3">
          <UserFace user={cheer.from} size="sm" />
          <Text numberOfLines={1} className="flex-1 font-bold text-ink">
            {t("study.cheerFrom", { name: nameOf({ user: cheer.from }) })}
          </Text>
          <Text className="text-xs text-ink-faint">
            {/* The account's clock, like every other time of the school day. */}
            {toDate(cheer.createdAt)?.toLocaleTimeString(i18n.language, {
              hour: "numeric",
              minute: "2-digit",
              timeZone: zone,
            })}
          </Text>
        </View>
      ))}
    </View>
  );
}
