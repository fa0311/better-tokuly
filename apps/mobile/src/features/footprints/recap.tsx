import { footprintsFacts, footprintsSince } from "@tokuly/core/footprints";
import { Share2 } from "lucide-react-native";
import { lazy, Suspense, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { useHandleOf } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { toast } from "#/components/toast";
import { useAccountTimeZone } from "#/features/history/data";
import { useMe } from "#/features/session/store";
import { useFormatDistance } from "#/features/settings/preferences";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { NS, useMarkRecapSeen, useRecap } from "./data";

/** Loaded when a picture is asked for: it brings h3-js, which sets aside 32 MB as it loads. */
const ShareFootprints = lazy(() =>
  import("./recap-picture").then((module) => ({ default: module.ShareFootprints })),
);

/**
 * What was uncovered since the account last looked, on あしあと and in the recap: shared as a
 * picture, or "見たよ", which starts the next one from now. Nothing when there is nothing new.
 */
export function FootprintsRecap() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const formatDistance = useFormatDistance();
  const zone = useAccountTimeZone();
  const handleOf = useHandleOf();
  const me = useMe();
  const read = useRecap();
  const seen = useMarkRecapSeen();
  const [sharing, setSharing] = useState(false);
  if (notRead(read)) return <NotRead compact query={read} namespace={NS} loading={null} />;
  const recap = read.data;
  const count = Number(recap.newCellCount);
  if (count === 0) return null;
  const since = footprintsSince(i18n, recap, zone);
  const facts = footprintsFacts(i18n, recap, formatDistance);
  return (
    <Card testID="footprints-recap" tone="sun" className="gap-2 p-4">
      <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
        🎁 {[t("recap.title"), since].filter(Boolean).join("・")}
      </Text>
      <Text className="text-2xl font-black" style={{ color: INK_ON_BRIGHT }}>
        {t("recap.cardHeadline", { count })}
      </Text>
      {facts.map((fact) => (
        <Text key={fact} className="font-bold" style={{ color: INK_ON_BRIGHT }}>
          {fact}
        </Text>
      ))}
      <View className="flex-row flex-wrap justify-end gap-2">
        <Button
          testID="footprints-recap-share"
          variant="secondary"
          size="sm"
          icon={<Share2 size={16} color={colors.ink} />}
          loading={sharing}
          onPress={() => setSharing(true)}
        >
          {t("recap.share")}
        </Button>
        <Button
          testID="footprints-recap-seen"
          variant="secondary"
          size="sm"
          loading={seen.isPending}
          onPress={() => seen.mutate()}
        >
          {t("mobile:footprints.recapSeen")}
        </Button>
      </View>
      {sharing && (
        <Suspense fallback={null}>
          <ShareFootprints
            recap={recap}
            text={{
              title: t("recap.cardTitle"),
              since,
              headline: t("recap.cardHeadline", { count }),
              facts,
              by: handleOf({ user: me?.user }),
            }}
            onDone={(error) => {
              setSharing(false);
              if (error) toast.error(errorMessage(error, { namespace: NS }));
            }}
          />
        </Suspense>
      )}
    </Card>
  );
}
