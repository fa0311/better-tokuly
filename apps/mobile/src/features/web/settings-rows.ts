import { router } from "expo-router";
import { Code, Database, ExternalLink, Link2, Paintbrush, Sparkles } from "lucide-react-native";
import i18n from "#/lib/i18n";
import type { SettingsRow } from "#/seams/settings";
import { webScreenHref } from "./handoff";

const onWeb = (path: string) => () => router.push(webScreenHref(path) as never);

/**
 * The settings the app does not have yet, in their groups: the web's pages, signed in. A row
 * leaves once the app has its own screen.
 */
export default [
  {
    id: "appearance",
    group: "appearance",
    order: 10,
    icon: Paintbrush,
    label: () => i18n.t("settings:sections.appearance.title"),
    hint: () => i18n.t("settings:sections.appearance.hint"),
    onPress: onWeb("/settings/appearance"),
  },
  {
    id: "features",
    group: "features",
    order: 10,
    icon: Sparkles,
    label: () => i18n.t("common:settingsGroups.features.title"),
    hint: () => i18n.t("common:settingsGroups.features.hint"),
    onPress: onWeb("/settings/group/features"),
  },
  {
    id: "connections",
    group: "connections",
    order: 10,
    icon: Link2,
    label: () => i18n.t("settings:sections.connections.title"),
    hint: () => i18n.t("settings:sections.connections.hint"),
    onPress: onWeb("/settings/connections"),
  },
  {
    id: "data",
    group: "data",
    order: 10,
    icon: Database,
    label: () => i18n.t("settings:sections.data.title"),
    hint: () => i18n.t("settings:sections.data.hint"),
    onPress: onWeb("/settings/data"),
  },
  {
    id: "developers",
    group: "about",
    order: 25,
    icon: Code,
    label: () => i18n.t("common:nav.developers"),
    onPress: onWeb("/developers"),
  },
  {
    id: "web",
    group: "about",
    order: 20,
    icon: ExternalLink,
    label: () => i18n.t("mobile:settings.web"),
    hint: () => i18n.t("mobile:settings.webHint"),
    onPress: onWeb("/settings"),
  },
] satisfies SettingsRow[];
