import type { geo } from "@tokuly/api";
import { footprintsFacts, footprintsSince } from "@tokuly/core/footprints";
import { RECAP_GLYPHS } from "@tokuly/core/footprints/live";
import { Gift, Share2 } from "lucide-react-native";
import { lazy, Suspense, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { useHandleOf } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useAccountTimeZone } from "#/features/history/data";
import { useMe } from "#/features/session/store";
import { useFormatDistance } from "#/features/settings/preferences";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { CelebrationInSheet } from "./celebrate";
import { NS, useMarkRecapSeen, useRecap } from "./data";

/** Loaded when a picture is asked for: it brings h3-js, which sets aside 32 MB as it loads. */
const ShareFootprints = lazy(() =>
  import("./recap-picture").then((module) => ({ default: module.ShareFootprints })),
);

/**
 * What was uncovered since the account last looked, on あしあと and in the recap, as on the web: a
 * nudge while there is something new, and its sheet. `always`: also the button that opens the sheet
 * whether or not anything is new.
 */
export function FootprintsRecap({ always = false }: { always?: boolean }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const read = useRecap();
  const seen = useMarkRecapSeen();
  const [open, setOpen] = useState(false);
  const count = Number(read.data?.newCellCount ?? 0);
  return (
    <>
      {always && (
        <Button
          testID="footprints-recap-open"
          variant="secondary"
          block
          icon={<Gift size={16} color={colors.ink} />}
          onPress={() => setOpen(true)}
        >
          {t("recap.open")}
        </Button>
      )}
      {notRead(read) ? (
        <NotRead compact query={read} namespace={NS} loading={null} />
      ) : (
        count > 0 && (
          <Pressable
            testID="footprints-recap-teaser"
            accessibilityRole="button"
            onPress={() => setOpen(true)}
            className="active:opacity-70"
          >
            {/* Drawn by hand: a present in its own colour, not a thing of a list. */}
            <Card tone="sun" className="flex-row items-center gap-3 p-4">
              <Text className="text-4xl">🎁</Text>
              <View className="min-w-0 flex-1">
                <Text className="font-black" style={{ color: INK_ON_BRIGHT }}>
                  {t("recap.teaser", { count })}
                </Text>
                <Text className="text-sm font-bold" style={{ color: INK_ON_BRIGHT }}>
                  {t("recap.teaserBody")}
                </Text>
              </View>
            </Card>
          </Pressable>
        )
      )}
      <Sheet
        visible={open}
        testID="footprints-recap"
        // Closing it marks it seen: the next one starts from now.
        onClose={() => {
          setOpen(false);
          if (count > 0) seen.mutate();
        }}
      >
        <View className="gap-3 p-4">
          <Heading>{t("recap.title")}</Heading>
          {notRead(read) ? (
            <NotRead compact query={read} namespace={NS} />
          ) : count === 0 ? (
            <Nothing of="footprintsRecap" />
          ) : (
            <>
              <CelebrationInSheet glyphs={RECAP_GLYPHS} />
              <Report recap={read.data} />
            </>
          )}
        </View>
      </Sheet>
    </>
  );
}

function Report({ recap }: { recap: geo.GetRecapResponse }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const formatDistance = useFormatDistance();
  const zone = useAccountTimeZone();
  const handleOf = useHandleOf();
  const me = useMe();
  const [sharing, setSharing] = useState(false);
  const headline = t("recap.cardHeadline", { count: Number(recap.newCellCount) });
  const since = footprintsSince(i18n, recap, zone);
  const facts = footprintsFacts(i18n, recap, formatDistance);
  return (
    <>
      <Card tone="sun" className="gap-2 p-4">
        <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
          {since}
        </Text>
        <Text className="text-2xl font-black" style={{ color: INK_ON_BRIGHT }}>
          {headline}
        </Text>
        {facts.map((fact) => (
          <Text key={fact} className="font-bold" style={{ color: INK_ON_BRIGHT }}>
            {fact}
          </Text>
        ))}
      </Card>
      <Button
        testID="footprints-recap-share"
        variant="secondary"
        block
        icon={<Share2 size={16} color={colors.ink} />}
        loading={sharing}
        onPress={() => setSharing(true)}
      >
        {t("recap.share")}
      </Button>
      {sharing && (
        <Suspense fallback={null}>
          <ShareFootprints
            recap={recap}
            text={{
              title: t("recap.cardTitle"),
              since,
              headline,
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
    </>
  );
}
