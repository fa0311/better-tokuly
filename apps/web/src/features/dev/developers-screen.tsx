import type { LinkProps } from "@tanstack/react-router";
import { BookOpenText, Bot, KeyRound, Puzzle, ShieldCheck, Webhook } from "lucide-react";
import type { ComponentType } from "react";
import { IconTile } from "#/components/ui/icon-tile";
import { Page } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";

/** The parts of the developer platform, in the order people usually need them. */
const AREAS: {
  id: "tokens" | "apps" | "bots" | "webhooks" | "authorized" | "reference";
  to: NonNullable<LinkProps["to"]>;
  icon: ComponentType<{ className?: string }>;
  tint: string;
}[] = [
  { id: "tokens", to: "/developers/tokens", icon: KeyRound, tint: "bg-lime" },
  { id: "apps", to: "/developers/apps", icon: Puzzle, tint: "bg-sky" },
  { id: "bots", to: "/developers/bots", icon: Bot, tint: "bg-sun" },
  { id: "webhooks", to: "/developers/webhooks", icon: Webhook, tint: "bg-coral" },
  { id: "authorized", to: "/developers/authorized", icon: ShieldCheck, tint: "bg-mint" },
  { id: "reference", to: "/docs/api", icon: BookOpenText, tint: "bg-brand text-on-brand" },
];

/** `/developers`: the way in to tokens, applications, bots, webhooks and the API reference. */
export function DevelopersScreen() {
  const { t } = useTranslation("dev");
  return (
    <Page title={t("title")} back="/me" wide>
      <div className="sticker rounded-card bg-brand p-5 text-on-brand">
        <p className="text-2xl leading-snug font-black">{t("home.hero")}</p>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed font-normal opacity-90">
          {t("home.lead")}
        </p>
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AREAS.map((area) => (
          <li key={area.id}>
            <Row
              card
              link={{ to: area.to }}
              className="h-full"
              leading={
                <IconTile tint={area.tint} size="xl">
                  <area.icon className="size-6" />
                </IconTile>
              }
              title={t(`home.areas.${area.id}.title`)}
              below={
                <span className="text-sm leading-snug text-ink-soft">
                  {t(`home.areas.${area.id}.body`)}
                </span>
              }
            />
          </li>
        ))}
      </ul>
    </Page>
  );
}
