import { expect } from "@playwright/test";
import { sql } from "./database";

/** The tables whose texts have the card of their first link. */
export type LinkedTable =
  | "chat_messages"
  | "notes"
  | "users"
  | "comments"
  | "plans"
  | "community_threads"
  | "community_replies"
  | "community_events"
  | "communities"
  | "date_polls"
  | "ask_questions"
  | "profile_extras"
  | "channels"
  | "live_streams";

/**
 * The site a link leads to, played by the database: nobody answers under `.invalid`, so its first
 * look finds nothing and leaves the job of a later one, which `look` has run now. What `answers`
 * writes is what the site would have said.
 */
export function linkedSite(host: string = crypto.randomUUID()) {
  const url = `https://${host}.invalid/articles/${crypto.randomUUID().slice(-12)}`;
  const key = (table: LinkedTable) => (table === "profile_extras" ? "user_id" : "id");
  const quoted = (value: string) => `'${value.replaceAll("'", "''")}'`;
  return {
    url,
    /** Back to the moment before the site was asked. */
    async notAsked(table: LinkedTable, id: string) {
      const preview = `SELECT link_preview IS NOT NULL FROM ${table} WHERE ${key(table)} = '${id}'`;
      await expect.poll(() => sql(preview)).toBe("t");
      sql(
        `UPDATE ${table} SET link_preview = NULL, link_checked_at = NULL WHERE ${key(table)} = '${id}'`,
      );
    },
    look(table: LinkedTable, id: string) {
      const run = sql(
        `UPDATE graphile_worker._private_jobs SET run_at = now() WHERE key = 'media.text_link:${table}:${id}' RETURNING 1`,
      );
      expect(run, "a later look is queued").toBe("1");
    },
    answers(page: { title?: string; description?: string; imageUrl?: string } = {}) {
      const preview = {
        url,
        title: "とても長い題名のページ".repeat(12),
        description: "とても長い説明".repeat(40),
        siteName: "Example News",
        imageUrl: "https://pictures.invalid/cover.jpg",
        imageWidth: 1200,
        imageHeight: 630,
        ...page,
      };
      sql(
        `INSERT INTO link_previews (url_hash, url, preview)
         VALUES (encode(sha256(convert_to(${quoted(url)}, 'UTF8')), 'hex'), ${quoted(url)}, ${quoted(JSON.stringify(preview))}::jsonb)`,
      );
    },
  };
}
