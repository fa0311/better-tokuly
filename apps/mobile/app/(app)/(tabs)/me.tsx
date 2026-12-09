import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Row, Section } from "#/components/page";
import { ProfileScreen } from "#/features/profile/profile-screen";
import { useMe } from "#/features/session/store";
import { useBadges } from "#/seams/badges";
import { HUB_ENTRIES } from "#/seams/hub";

/**
 * じぶん: the own profile in the one profile layout, and under it the hub, the
 * way into every area that has no tab. Signing out is in the settings.
 */
export default function Me() {
  // The labels are read below in the language of this render.
  useTranslation();
  const me = useMe();
  const badges = useBadges();
  return (
    <ProfileScreen
      handle={me?.user?.handle ?? ""}
      hub={
        <Section>
          {HUB_ENTRIES.map((entry) => (
            <Row
              key={entry.id}
              testID={`me-${entry.id}`}
              label={entry.label()}
              badge={entry.badge ? badges[entry.badge] : undefined}
              onPress={() => router.push(entry.href)}
            />
          ))}
        </Section>
      }
    />
  );
}
