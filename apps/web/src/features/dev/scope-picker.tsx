import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { Chip } from "#/components/ui/card";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { type dev, localized, scopesQuery } from "./api";

import {
  groupScopes,
  LOCATION_DOMAIN,
  levelOf,
  type ScopeGroup,
  type ScopeLevel,
  withLevel,
  withScope,
  writesWithoutSpending,
} from "./scopes";

/**
 * Choosing what a token or an application may do: one row per domain of the
 * scope catalogue (nothing, read, or read and write) with a switch for each
 * power that is in neither, location first and on its own. The wording comes from the catalogue.
 */
export function ScopePicker({
  value,
  onChange,
  offered,
}: {
  value: string[];
  onChange(scopes: string[]): void;
  /** Leaves scopes out of the choice (a bot's token cannot hold every scope). */
  offered?(scope: dev.ScopeInfo): boolean;
}) {
  const { t } = useTranslation("dev");
  const catalogue = useQuery(scopesQuery);
  if (notRead(catalogue))
    return (
      <NotRead compact query={catalogue} namespace="dev" loading={<Skeleton className="h-64" />} />
    );

  const groups = groupScopes(catalogue.data.filter((scope) => offered?.(scope) ?? true));
  const location = groups.find((group) => group.domain === LOCATION_DOMAIN);
  const others = groups.filter((group) => group !== location);
  const set = (domain: string, level: ScopeLevel) => onChange(withLevel(value, domain, level));

  return (
    <div className="flex flex-col gap-3">
      {location && (
        // Drawn by hand: the one group of scopes that is set apart, with its control.
        <div className="rounded-2xl border-2 border-ink bg-sun/25 p-3">
          <p className="flex items-center gap-1.5 text-sm font-black">
            <MapPin className="size-4" />
            {t("scopes.locationTitle")}
          </p>
          <p className="mt-1 text-xs font-bold leading-relaxed text-ink-soft">
            {t("scopes.locationWarning")}
          </p>
          <ScopeRow group={location} level={levelOf(value, location.domain)} onChange={set} bare />
        </div>
      )}
      <ul className="flex flex-col divide-y-2 divide-line rounded-2xl border-2 border-line">
        {others.map((group) => (
          <li key={group.domain} className="px-3">
            <ScopeRow group={group} level={levelOf(value, group.domain)} onChange={set} />
            {group.powers.map((power) => (
              <PowerRow
                key={power.scope}
                power={power}
                chosen={value.includes(power.scope)}
                onChange={(chosen) => onChange(withScope(value, power.scope, chosen))}
              />
            ))}
          </li>
        ))}
      </ul>
      {writesWithoutSpending(value) && groups.some((group) => group.domain === "wallet") && (
        <Notice>{t("scopes.spendHint")}</Notice>
      )}
    </div>
  );
}

function ScopeRow({
  group,
  level,
  onChange,
  bare,
}: {
  group: ScopeGroup<dev.ScopeInfo>;
  level: ScopeLevel;
  onChange(domain: string, level: ScopeLevel): void;
  /** Inside a box of its own: no "sensitive" label (the box says why). */
  bare?: boolean;
}) {
  const { t, i18n } = useTranslation("dev");
  const levels: ScopeLevel[] = [
    "none",
    ...(group.read ? (["read"] as const) : []),
    ...(group.write ? (["write"] as const) : []),
  ];
  // What the chosen level allows; before choosing, what reading would.
  const described = level === "write" ? group.write : (group.read ?? group.write);
  return (
    <div className="py-2.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <span className="font-mono text-sm font-bold">{group.domain}</span>
        {group.sensitive && !bare && (
          <Chip className="bg-sun text-[#17122b]">{t("scopes.sensitive")}</Chip>
        )}
        <ChoiceGroup
          label={group.domain}
          value={level}
          onChange={(next) => onChange(group.domain, next)}
          className="ml-auto inline-flex gap-0.5 rounded-full bg-surface-2 p-0.5"
        >
          {levels.map((option) => (
            <Choice
              key={option}
              value={option}
              className={cn(
                "inline-flex h-8 items-center rounded-full px-3 text-xs font-black transition-colors",
                level === option
                  ? option === "none"
                    ? "bg-surface text-ink"
                    : "bg-brand text-on-brand"
                  : "text-ink-soft hover:text-ink",
              )}
            >
              {t(`scopes.level.${option}`)}
            </Choice>
          ))}
        </ChoiceGroup>
      </div>
      <p
        className={cn(
          "mt-1 text-xs leading-relaxed",
          level === "none" ? "text-ink-faint" : "font-bold text-ink-soft",
        )}
      >
        {localized(described?.description, i18n.language)}
      </p>
    </div>
  );
}

/** A power that is in neither level of its domain: on or off. */
function PowerRow({
  power,
  chosen,
  onChange,
}: {
  power: dev.ScopeInfo;
  chosen: boolean;
  onChange(chosen: boolean): void;
}) {
  const { t, i18n } = useTranslation("dev");
  return (
    <div className="-mx-3 pb-1">
      <SwitchRow
        label={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm">{power.scope}</span>
            {power.sensitive && (
              <Chip className="bg-sun text-[#17122b]">{t("scopes.sensitive")}</Chip>
            )}
          </span>
        }
        hint={
          <span className="mt-1 block text-xs leading-relaxed">
            {localized(power.description, i18n.language)}
          </span>
        }
        checked={chosen}
        onChange={onChange}
      />
    </div>
  );
}

/** What granted scopes mean, in the catalogue's words: sensitive ones set apart. */
export function ScopeMeanings({ scopes }: { scopes: dev.ScopeInfo[] }) {
  const { t, i18n } = useTranslation("connectedApps");
  return (
    <ul className="flex flex-col gap-2">
      {scopes.map((scope) => (
        // Drawn by hand: what an app may do, one box each; the sensitive ones stand out.
        <li
          key={scope.scope}
          className={cn(
            "rounded-2xl px-3.5 py-2.5",
            scope.sensitive ? "border-2 border-ink bg-sun/25" : "bg-surface-2",
          )}
        >
          <p className="text-[15px] font-bold leading-relaxed">
            {localized(scope.description, i18n.language)}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-1.5">
            <Chip className="bg-surface font-mono">{scope.scope}</Chip>
            {scope.includes.length > 0 && <Chip className="bg-surface">{t("includesRead")}</Chip>}
            {scope.sensitive && <Chip className="bg-sun text-[#17122b]">{t("sensitive")}</Chip>}
          </p>
        </li>
      ))}
    </ul>
  );
}
