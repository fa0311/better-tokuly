import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
  AtSign,
  BookOpen,
  Database,
  FileText,
  Link2,
  LockKeyhole,
  Scale,
  ShieldCheck,
  ShieldHalf,
  UserRound,
} from "lucide-react-native";
import { WEB_URL } from "#/lib/config";
import i18n from "#/lib/i18n";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "profile",
    group: "account",
    order: 2,
    icon: UserRound,
    label: () => i18n.t("settings:sections.profile.title"),
    hint: () => i18n.t("settings:sections.profile.hint"),
    onPress: () => router.push("/settings/profile"),
  },
  {
    id: "account",
    group: "account",
    order: 3,
    icon: AtSign,
    label: () => i18n.t("settings:sections.account.title"),
    hint: () => i18n.t("settings:sections.account.hint"),
    onPress: () => router.push("/settings/account"),
  },
  {
    id: "privacy",
    group: "privacy",
    order: 4,
    icon: ShieldHalf,
    label: () => i18n.t("settings:sections.privacy.title"),
    hint: () => i18n.t("settings:sections.privacy.hint"),
    onPress: () => router.push("/settings/privacy"),
  },
  {
    id: "security",
    group: "account",
    order: 6,
    icon: LockKeyhole,
    label: () => i18n.t("settings:sections.security.title"),
    hint: () => i18n.t("settings:sections.security.hint"),
    onPress: () => router.push("/settings/security"),
  },
  {
    id: "data",
    group: "data",
    order: 10,
    icon: Database,
    label: () => i18n.t("settings:sections.data.title"),
    hint: () => i18n.t("settings:sections.data.hint"),
    onPress: () => router.push("/settings/data"),
  },
  // The operator's documents, as the web's settings end with them: their pages open in the in-app browser.
  {
    id: "terms",
    group: "about",
    order: 27,
    icon: FileText,
    label: () => i18n.t("mobile:settings.terms"),
    onPress: () => void WebBrowser.openBrowserAsync(`${WEB_URL}/terms`),
  },
  {
    id: "privacy-policy",
    group: "about",
    order: 28,
    icon: ShieldCheck,
    label: () => i18n.t("mobile:settings.privacyPolicy"),
    onPress: () => void WebBrowser.openBrowserAsync(`${WEB_URL}/privacy`),
  },
  {
    id: "rules",
    group: "about",
    order: 29,
    icon: BookOpen,
    label: () => i18n.t("mobile:settings.rules"),
    onPress: () => void WebBrowser.openBrowserAsync(`${WEB_URL}/rules`),
  },
  {
    id: "licenses",
    group: "about",
    order: 30,
    icon: Scale,
    label: () => i18n.t("mobile:settings.licenses"),
    onPress: () => router.push("/licenses"),
  },
  {
    id: "connections",
    group: "connections",
    order: 10,
    icon: Link2,
    label: () => i18n.t("settings:sections.connections.title"),
    hint: () => i18n.t("settings:sections.connections.hint"),
    onPress: () => router.push("/settings/connections"),
  },
] satisfies SettingsRow[];
