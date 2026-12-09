import { type SettingsGroupId, settingsGroup } from "@tokuly/core/navigation";
import { EmptyState } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { SettingsRows } from "./settings-nav";
import { SettingsPage } from "./settings-page";

/** `/settings/group/<id>`: the pages of one group of the settings. */
export function SettingsGroupScreen({ groupId }: { groupId: string }) {
  const { t } = useTranslation("common");
  const group = settingsGroup(groupId);
  if (!group) return <EmptyState emoji="🧭" title={t("document.notFound")} />;
  return (
    <SettingsPage title={t(group.label)}>
      <nav aria-label={t(group.label)} className="sticker rounded-card bg-surface p-2">
        <SettingsRows group={group.id as SettingsGroupId} />
      </nav>
    </SettingsPage>
  );
}
