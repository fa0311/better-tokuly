/**
 * Scopes as the forms handle them. A scope is `<domain>:<power>`. Writing
 * includes reading, so a form offers one choice of the two per domain: nothing,
 * read, or read and write. A power with a name of its own (`live:broadcast`)
 * is in neither, and is a choice by itself beside them.
 */

/** What the catalogue says about one scope (the fields of `ScopeInfo` used here). */
export interface ScopeEntry {
  scope: string;
  domain: string;
  power: string;
  sensitive: boolean;
}

export type ScopeLevel = "none" | "read" | "write";

/** One domain of the catalogue with the levels and the named powers it offers. */
export interface ScopeGroup<T extends ScopeEntry = ScopeEntry> {
  domain: string;
  read?: T;
  write?: T;
  /** The powers with a name of their own, each chosen by itself. */
  powers: T[];
  /** Whether a level is sensitive; a named power says it for itself. */
  sensitive: boolean;
}

/** The domain whose scopes carry location: shown on its own, with a warning. */
export const LOCATION_DOMAIN = "geo";
/** The scope everything that spends coins needs, whatever its own domain. */
export const SPEND_SCOPE = "wallet:write";

/** The catalogue by domain, in the catalogue's order. */
export function groupScopes<T extends ScopeEntry>(catalogue: readonly T[]): ScopeGroup<T>[] {
  const groups = new Map<string, ScopeGroup<T>>();
  for (const entry of catalogue) {
    const group = groups.get(entry.domain) ?? {
      domain: entry.domain,
      powers: [],
      sensitive: false,
    };
    if (entry.power === "read" || entry.power === "write") {
      group[entry.power] = entry;
      group.sensitive ||= entry.sensitive;
    } else {
      group.powers.push(entry);
    }
    groups.set(entry.domain, group);
  }
  return [...groups.values()];
}

/** The level a selection gives a domain. */
export function levelOf(selected: readonly string[], domain: string): ScopeLevel {
  if (selected.includes(`${domain}:write`)) return "write";
  if (selected.includes(`${domain}:read`)) return "read";
  return "none";
}

/** The selection with one domain set to a level (one of the two scopes: write includes read). */
export function withLevel(selected: readonly string[], domain: string, level: ScopeLevel) {
  const others = selected.filter(
    (scope) => scope !== `${domain}:read` && scope !== `${domain}:write`,
  );
  return level === "none" ? others : [...others, `${domain}:${level}`];
}

/** The selection with one scope in it or not. */
export function withScope(selected: readonly string[], scope: string, chosen: boolean) {
  const others = selected.filter((other) => other !== scope);
  return chosen ? [...others, scope] : others;
}

/** Whether a selection can write somewhere but could not pay for anything. */
export function writesWithoutSpending(selected: readonly string[]): boolean {
  return (
    !selected.includes(SPEND_SCOPE) &&
    selected.some((scope) => scope.endsWith(":write") && scope !== SPEND_SCOPE)
  );
}

/** The scopes named in a space-separated list (`ApiMethod.scope`, `WebhookEventType.scope`). */
export function splitScopes(list: string): string[] {
  return list.split(/\s+/).filter(Boolean);
}
