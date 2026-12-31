import { Link } from "@tanstack/react-router";
import { Heading } from "#/components/ui/block";
import { buttonLook } from "#/components/ui/button";
import { Page } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";
import { useDeck } from "./deck-store";
import { withDeckOff, withDeckOn } from "./layout";
import { ShortcutList } from "./shortcuts";
import { useWideEnough } from "./wide";

/** Turning the deck on or off, and its keys. */
export function DeckSettingsScreen() {
  const { t } = useTranslation("deck");
  const wide = useWideEnough();
  const { layout, change } = useDeck();
  return (
    <Page title={t("title")} back="/settings">
      <p className="px-1 text-sm leading-relaxed text-ink-soft">{t("settingsPage.lead")}</p>
      <div className="mt-4 rounded-card bg-surface p-1.5">
        <SwitchRow
          label={t("settingsPage.switch")}
          hint={wide ? t("settingsPage.switchHint") : t("narrow.title")}
          checked={layout.enabled}
          disabled={!wide}
          onChange={(on) => change(on ? withDeckOn : withDeckOff)}
        />
      </div>
      {/* There whether it is on or off: turning it on moves nothing below, and off, the page offers it. */}
      {wide && (
        <Link to="/deck" className={buttonLook({ class: "mt-4" })}>
          {t("settingsPage.open")}
        </Link>
      )}
      <Heading level={4} className="mt-8 mb-2 px-1">
        {t("shortcuts.title")}
      </Heading>
      <div className="rounded-card bg-surface p-3">
        <ShortcutList />
      </div>
      <p className="mt-6 px-1 text-xs leading-relaxed text-ink-faint">
        {t("settingsPage.storage")}
      </p>
    </Page>
  );
}
