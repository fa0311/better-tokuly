import { Search } from "lucide-react";
import { HubSections } from "#/components/hub";
import { NotificationsBell } from "#/components/notifications-bell";
import { ProfileScreen } from "#/features/profile/profile-screen";
import { openQuickSearch } from "#/features/search";
import { useTranslation } from "#/lib/use-translation";
import { HUB_CARDS } from "#/seams/hub-cards";
import { useMe } from "#/stores/session";

/**
 * "じぶん": the own profile in the one profile layout (its owner's actions,
 * the numbers only they see), and under it the hub: search, the bell, and the
 * entries of `@tokuly/core/navigation` in named sections. Signing out is in
 * the settings.
 */
export function MeScreen() {
  const { t } = useTranslation("common");
  const me = useMe();
  if (!me?.user) return null;
  return (
    <ProfileScreen
      handle={me.user.handle}
      hub={
        <section data-testid="me-hub" aria-labelledby="me-hub-title">
          {/* The page is named for screen readers; the profile above already shows who it is. */}
          {/* Drawn by hand: a name only a screen reader says. */}
          <h2 id="me-hub-title" className="sr-only">
            {t("nav.me")}
          </h2>
          <div className="mt-4 flex items-center gap-2">
            {/* Search from the hub: on phones this is the way in to the quick search. */}
            <button
              type="button"
              onClick={() => openQuickSearch()}
              className="pressable sticker-sm flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full bg-surface px-4 text-left font-bold text-ink-soft"
            >
              <Search className="size-5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{t("hub.search")}</span>
            </button>
            <NotificationsBell className="pressable sticker-sm size-12 shrink-0 rounded-full bg-surface md:hidden" />
          </div>
          <div className="mt-6">
            <HubSections cards={HUB_CARDS} />
          </div>
        </section>
      }
    />
  );
}
