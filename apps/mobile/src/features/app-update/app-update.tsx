import { olderThan, updateFor } from "@tokuly/core/server";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as v from "valibot";
import { create } from "zustand";
import { Button } from "#/components/button";
import { LogoMark } from "#/components/logo";
import { useOnAppActive } from "#/lib/app-state";
import { SERVER_URL } from "#/lib/config";
import { appVersion, osKind } from "#/platform/device";
import { readSecure, writeSecure } from "#/platform/secure-storage";

/**
 * Keeping the app current. The server says which app versions are current (`/app-stores.json`:
 * `latest`, the newest release, and `prerelease`, the newest pre-release, from the official
 * releases unless its operator set one; `minimum`; and where this phone's platform gets each, see
 * docs/operate/configuration.md, "The app"). An app on a pre-release is offered the newer of the
 * two, an app on a release only a newer release (`updateFor`): a card says a new version is out,
 * with a button to where it is to be had; "later" keeps it away until the next version. Older than
 * `minimum`, a screen over everything says the app has to be updated to go on. Nothing set, nothing
 * shows. Read when the app starts and each time it comes back to the front.
 */

const AppReleaseSchema = v.object({
  android: v.fallback(v.nullable(v.string()), null),
  ios: v.fallback(v.nullable(v.string()), null),
  latest: v.fallback(v.nullable(v.string()), null),
  // Servers before pre-release channels send neither: then only `latest` is offered.
  prerelease: v.fallback(v.nullable(v.string()), null),
  androidPrerelease: v.fallback(v.nullable(v.string()), null),
  minimum: v.fallback(v.nullable(v.string()), null),
});
type AppRelease = v.InferOutput<typeof AppReleaseSchema>;

/** The version whose card was waved away: it comes back for a newer one. */
const DISMISSED_KEY = "tokuly.update.dismissed";
/** At most one look per this long, however often the app comes back to the front. */
const LOOK_EVERY_MS = 60 * 60_000;

interface UpdateState {
  release: AppRelease | null;
  dismissed: string | null;
  lookedAt: number;
}

const useUpdate = create<UpdateState>(() => ({ release: null, dismissed: null, lookedAt: 0 }));
/** For tests: what was read and waved away. */
export const appUpdateStore = useUpdate;

async function look(force = false): Promise<void> {
  if (!SERVER_URL) return;
  const now = Date.now();
  if (!force && now - useUpdate.getState().lookedAt < LOOK_EVERY_MS) return;
  useUpdate.setState({ lookedAt: now });
  try {
    const response = await fetch(`${SERVER_URL}/app-stores.json`, {
      // The file is cached for an hour on the way; a raised minimum has to be seen at the next look.
      headers: { accept: "application/json", "cache-control": "no-cache" },
    });
    if (!response.ok) return;
    const parsed = v.safeParse(AppReleaseSchema, await response.json());
    if (parsed.success) useUpdate.setState({ release: parsed.output });
  } catch {
    // Offline or an older server without the file: nothing to say, the next start looks again.
  }
}

/** Where this phone gets `version` of the app (`latest` when not given), only an `https` address. */
function updateUrl(release: AppRelease, version?: string | null): string | null {
  const url =
    osKind === "ios"
      ? release.ios
      : version && version !== release.latest && version === release.prerelease
        ? release.androidPrerelease
        : release.android;
  return url && /^https:\/\/\S+$/.test(url) ? url : null;
}

/** The card for a new version and the screen for one too old; mounted once, above every screen. */
export function AppUpdate() {
  const release = useUpdate((state) => state.release);
  const dismissed = useUpdate((state) => state.dismissed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void readSecure(DISMISSED_KEY)
      .then((value) => useUpdate.setState({ dismissed: value }))
      .catch(() => undefined)
      .finally(() => setReady(true));
    void look(true);
  }, []);
  useOnAppActive(() => void look());

  if (!release || !ready) return null;
  const next = updateFor(appVersion, release);
  const url = updateUrl(release, next);
  if (olderThan(appVersion, release.minimum)) return <TooOld url={url} />;
  if (url && next && dismissed !== next) return <NewVersion latest={next} url={url} />;
  return null;
}

function NewVersion({ latest, url }: { latest: string; url: string }) {
  const { t } = useTranslation("mobile");
  const insets = useSafeAreaInsets();
  const later = () => {
    useUpdate.setState({ dismissed: latest });
    void writeSecure(DISMISSED_KEY, latest).catch(() => undefined);
  };
  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 0, right: 0, top: insets.top + 8 }}
      className="items-center px-4"
    >
      <View
        testID="app-update-card"
        accessibilityRole="alert"
        className="w-full max-w-md flex-row items-center gap-3 rounded-3xl border-2 border-ink bg-sun p-3"
      >
        <View className="min-w-0 flex-1">
          <Text className="font-black text-[#17122b]">{t("update.title")}</Text>
          <Text className="text-[13px] text-[#17122b]">
            {t("update.body", { version: latest, installed: appVersion })}
          </Text>
          <Pressable
            testID="app-update-later"
            accessibilityRole="button"
            onPress={later}
            hitSlop={8}
            className="mt-1 self-start"
          >
            <Text className="text-[13px] font-bold text-[#17122b] underline">
              {t("update.later")}
            </Text>
          </Pressable>
        </View>
        <Button testID="app-update-open" size="sm" onPress={() => void Linking.openURL(url)}>
          {t("update.open")}
        </Button>
      </View>
    </View>
  );
}

function TooOld({ url }: { url: string | null }) {
  const { t } = useTranslation("mobile");
  const insets = useSafeAreaInsets();
  return (
    <View
      testID="app-update-required"
      accessibilityViewIsModal
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        paddingTop: insets.top + 24,
        paddingBottom: insets.bottom + 24,
      }}
      className="items-center justify-center gap-4 bg-bg px-8"
    >
      <LogoMark size={72} />
      <Text className="text-center text-2xl font-black text-ink">{t("update.requiredTitle")}</Text>
      <Text className="text-center text-base text-ink-soft">
        {url ? t("update.requiredBody") : t("update.requiredBodyNoLink")}
      </Text>
      <Text className="text-center text-sm text-ink-soft">
        {t("update.installed", { version: appVersion })}
      </Text>
      {url && (
        <Button size="lg" block onPress={() => void Linking.openURL(url)}>
          {t("update.open")}
        </Button>
      )}
    </View>
  );
}
