import {
  AtSign,
  EyeOff,
  HardDriveDownload,
  Link2,
  Palette,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useTranslation } from "#/lib/use-translation";
import type { SettingsSection } from "#/seams/settings";
import { useMe } from "#/stores/session";

const INK = "text-[#17122b]";
const strings = (id: string) => ({
  title: `settings:sections.${id}.title`,
  hint: `settings:sections.${id}.hint`,
});

/**
 * The sections the settings feature owns. Pages of other features (notifications,
 * comments, "use as an app") add their own row from their `settings-section.ts`.
 */
export default [
  {
    id: "profile",
    group: "account",
    order: 10,
    to: "/settings/profile",
    icon: UserRound,
    tint: `bg-sky ${INK}`,
    ...strings("profile"),
  },
  {
    id: "accounts",
    group: "account",
    order: 25,
    to: "/settings/accounts",
    icon: Users,
    tint: `bg-sky ${INK}`,
    ...strings("accounts"),
  },
  {
    id: "account",
    group: "account",
    order: 20,
    to: "/settings/account",
    icon: AtSign,
    tint: `bg-sun ${INK}`,
    ...strings("account"),
    useAttention: () => {
      const { t } = useTranslation("settings");
      const me = useMe();
      return me?.email && !me.emailVerified ? t("home.attention.emailUnverified") : undefined;
    },
  },
  {
    id: "security",
    group: "account",
    order: 30,
    to: "/settings/security",
    icon: ShieldCheck,
    tint: `bg-mint ${INK}`,
    ...strings("security"),
  },
  {
    id: "privacy",
    group: "privacy",
    order: 40,
    to: "/settings/privacy",
    icon: EyeOff,
    tint: `bg-pink ${INK}`,
    ...strings("privacy"),
  },
  {
    id: "appearance",
    group: "appearance",
    order: 60,
    to: "/settings/appearance",
    icon: Palette,
    tint: `bg-lime ${INK}`,
    ...strings("appearance"),
  },
  {
    id: "connections",
    group: "connections",
    order: 80,
    to: "/settings/connections",
    icon: Link2,
    tint: `bg-coral ${INK}`,
    ...strings("connections"),
  },
  {
    id: "data",
    group: "data",
    order: 90,
    to: "/settings/data",
    icon: HardDriveDownload,
    tint: "bg-brand text-on-brand",
    ...strings("data"),
    useAttention: () => {
      const { t } = useTranslation("settings");
      return useMe()?.deletionScheduledAt ? t("home.attention.deletionScheduled") : undefined;
    },
  },
] satisfies SettingsSection[];
