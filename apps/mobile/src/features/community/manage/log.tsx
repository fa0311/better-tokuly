import { community, toMillis } from "@tokuly/api";
import {
  can,
  LOG_ACTION_KEYS,
  LOG_ACTIONS,
  logDetails,
  loggedContent,
  pseudonymName,
} from "@tokuly/core/community";
import { History } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { useHandleOf, useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { useTheme } from "#/lib/theme";
import { itemsOf, NS, useModerationLog } from "../data";
import { useDurationLabel, useWhen } from "../parts";
import { StaffList } from "./list";
import { HistorySheet } from "./sheets";

const ALL = community.ModerationAction.UNSPECIFIED;

/** The moderation log, newest first: who did what to whom (never who wrote an anonymous post). */
export function LogSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const [action, setAction] = useState<community.ModerationAction>(ALL);
  const [history, setHistory] = useState<community.ContentRef["content"]>();
  const log = useModerationLog(c.id, action);
  const canRead = can(c, community.Permission.MODERATE_CONTENT);
  return (
    <>
      <Section>
        <SelectField
          testID="log-filter"
          label={t("log.filter")}
          value={String(action)}
          onChange={(next) => setAction(Number(next))}
          options={[
            { value: String(ALL), label: t("log.all") },
            ...LOG_ACTIONS.map((value) => ({
              value: String(value),
              label: t(`log.action.${LOG_ACTION_KEYS[value]}`),
            })),
          ]}
        />
      </Section>
      <StaffList
        testID="log"
        query={log}
        rows={itemsOf(log.data)}
        empty={{ emoji: "📒", title: t("log.empty") }}
      >
        {(entry) => (
          <Entry key={entry.id} entry={entry} onHistory={canRead ? setHistory : undefined} />
        )}
      </StaffList>
      {history && <HistorySheet content={history} onClose={() => setHistory(undefined)} />}
    </>
  );
}

function Entry({
  entry,
  onHistory,
}: {
  entry: community.ModerationLogEntry;
  /** For who may read what the entry is about. */
  onHistory?(content: community.ContentRef["content"]): void;
}) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const when = useWhen();
  const duration = useDurationLabel();
  const content = loggedContent(entry);
  const target = entry.targetPseudonym
    ? pseudonymName(entry.targetPseudonym, i18n.language)
    : entry.targetUser
      ? handleOf({ user: entry.targetUser })
      : "";
  const by = entry.actor
    ? t(entry.siteModeration ? "log.bySite" : "log.by", { name: nameOf({ user: entry.actor }) })
    : t("log.automatic");
  const details = logDetails(i18n, entry, { when, duration });
  return (
    <View testID="log-entry" className="gap-1 rounded-card bg-surface p-4">
      <Text className="font-bold text-ink">
        {t(`log.action.${LOG_ACTION_KEYS[entry.action] ?? "other"}`)}
      </Text>
      <Text className="text-sm text-ink-soft">{target ? `${by} → ${target}` : by}</Text>
      {entry.reason !== "" && (
        <Text className="text-sm text-ink">{t("log.reason", { reason: entry.reason })}</Text>
      )}
      {details.length > 0 && <Text className="text-xs text-ink-faint">{details.join(" · ")}</Text>}
      <View className="min-h-8 flex-row items-center gap-2">
        <Text className="flex-1 text-xs text-ink-faint">
          {entry.createdAt ? when(toMillis(entry.createdAt)) : ""}
        </Text>
        {onHistory && content.case && (
          <Button
            testID="log-history"
            size="sm"
            variant="ghost"
            icon={<History size={16} color={colors.ink} />}
            onPress={() => onHistory(content)}
          >
            {t("history.action")}
          </Button>
        )}
      </View>
    </View>
  );
}
