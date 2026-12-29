import { settingsGroup } from "@tokuly/core/navigation";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { EmptyState, Page, Row, Section } from "#/components/page";
import { rowsOf, type SettingsEntry } from "#/seams/settings";
import { SettingIcon } from "./setting-icon";

const nothingWaits = () => undefined;

function SettingRow({ row }: { row: SettingsEntry }) {
  const { t } = useTranslation();
  const useAttention = row.useAttention ?? nothingWaits;
  const attention = useAttention();
  return (
    <Row
      testID={`settings-${row.id}`}
      leading={<SettingIcon icon={row.icon} tint={row.tint} />}
      title={t(row.label)}
      note={attention ?? t(row.hint)}
      attention={Boolean(attention)}
      onWeb={row.onWeb}
      onPress={row.onPress}
    />
  );
}

/** One group of the settings: its pages, as the features declare them (`#/seams/settings`). */
export function SettingsGroupScreen({ groupId }: { groupId: string }) {
  const { t } = useTranslation("common");
  const group = settingsGroup(groupId);
  if (!group) return <EmptyState emoji="🧭" title={t("document.notFound")} />;
  return (
    <Page testID={`settings-group-${group.id}-screen`}>
      <Stack.Screen options={{ title: t(group.label) }} />
      <Section>
        {rowsOf(group.id).map((row) => (
          <SettingRow key={row.id} row={row} />
        ))}
      </Section>
    </Page>
  );
}
