import type { QueryClient, QueryKey } from "@tanstack/query-core";
import type { Versioned } from "./held-once";
import { KEPT_GC_MS } from "./kept-time";

/**
 * Rule 5 of `docs/domains/realtime.md#client-contract` for a kind that belongs to the whole app (accounts,
 * channels): any answer may name any of them, so there is no conversation whose end is theirs, and
 * each is let go by itself.
 *
 * All of a kind are one entry of the query cache, so whatever empties the cache (another account
 * signs in, or nobody) empties this. One entry each would tell everybody who watches the cache (what
 * keeps it on the device, above all) of every name in every answer.
 */

/**
 * How long a value nobody draws is held after an answer last named it: as long as the cache may hold
 * a row that names it. A row outlives the ordinary time of the cache where the device keeps its query,
 * and it would show its own older copy again if this went first.
 */
export const HELD_VALUE_MS = KEPT_GC_MS;

/** What can be let go is looked for at most this often, when an answer comes. */
const SWEEP_MS = 5 * 60_000;

interface Entry<T> {
  value?: T;
  watchers: Set<() => void>;
  /** When an answer last named it, or the last who drew it stopped. */
  usedAt: number;
}

export class HeldValues<T extends Versioned> {
  private readonly entries = new Map<string, Entry<T>>();
  private sweptAt = Date.now();

  get size(): number {
    return this.entries.size;
  }

  get(id: string): T | undefined {
    return this.entries.get(id)?.value;
  }

  /**
   * Holds each of `values` that is newer than the copy here. Who draws one that changed is told once
   * all are in, so that no two of them are drawn from different answers. A value without a version
   * is a copy of nothing.
   */
  hold(values: Iterable<T>): void {
    const now = Date.now();
    const told = new Set<() => void>();
    for (const value of values) {
      if (!value.id || !value.version) continue;
      const entry = this.entry(value.id, now);
      entry.usedAt = now;
      if (entry.value && entry.value.version >= value.version) continue;
      entry.value = value;
      for (const watcher of entry.watchers) told.add(watcher);
    }
    if (now - this.sweptAt >= SWEEP_MS) this.sweep(now);
    for (const changed of told) changed();
  }

  /** Calls `changed` when a newer copy of `id` comes, and holds what is here of it until the returned function is called. */
  watch(id: string, changed: () => void): () => void {
    const entry = this.entry(id, Date.now());
    entry.watchers.add(changed);
    return () => {
      entry.watchers.delete(changed);
      entry.usedAt = Date.now();
    };
  }

  private entry(id: string, now: number): Entry<T> {
    let entry = this.entries.get(id);
    if (!entry) {
      entry = { watchers: new Set(), usedAt: now };
      this.entries.set(id, entry);
    }
    return entry;
  }

  private sweep(now: number): void {
    this.sweptAt = now;
    for (const [id, { watchers, usedAt }] of this.entries)
      if (watchers.size === 0 && now - usedAt >= HELD_VALUE_MS) this.entries.delete(id);
  }
}

/** The values held under `key`, if any are. */
export const peekValues = <T extends Versioned>(queryClient: QueryClient, key: QueryKey) =>
  queryClient.getQueryData<HeldValues<T>>(key);

/** The values held under `key`; none yet when nothing was. */
export function heldValues<T extends Versioned>(
  queryClient: QueryClient,
  key: QueryKey,
): HeldValues<T> {
  const there = peekValues<T>(queryClient, key);
  if (there) return there;
  queryClient
    .getQueryCache()
    .build(
      queryClient,
      queryClient.defaultQueryOptions({ queryKey: key, gcTime: Number.POSITIVE_INFINITY }),
    );
  const values = new HeldValues<T>();
  queryClient.setQueryData(key, values);
  return values;
}
