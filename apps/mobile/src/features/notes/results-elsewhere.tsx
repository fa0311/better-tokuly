import { useQuery } from "@tanstack/react-query";
import { federation } from "@tokuly/api";
import { federationQueries } from "@tokuly/core/federation";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { api } from "#/lib/api";

/** Other servers cannot show the results to those who voted alone: they get them when the poll ends. */
export function ResultsElsewhere() {
  const { t } = useTranslation("polls");
  const { data } = useQuery(
    federationQueries.settings(() => api().service(federation.FederationService)),
  );
  if (!data?.settings?.enabled) return null;
  return <Text className="text-xs text-ink-soft">{t("editor.elsewhere")}</Text>;
}
