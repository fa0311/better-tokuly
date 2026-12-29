import { sql } from "./database";

/**
 * The prompt of a day reaches `accounts`, `secondsAgo` ago. The prompt time is a secret drawn at
 * random, so the tests do not wait for it: each gets a region of its own (nobody else is in it,
 * and the planner never draws it) with a day already told, on today's date in Tokyo, where the
 * test accounts live. The window is the server's, from that moment. Not the staff call
 * `SendPromptNow`: it wakes a real region once a day, before accounts made later exist.
 */
export function promptReached(accounts: { userId: string }[], secondsAgo = 0): void {
  const region = `e2e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const at = `now() - make_interval(secs => ${Number(secondsAgo)})`;
  const users = accounts.map((account) => `'${account.userId}'`).join(",");
  sql(`
    INSERT INTO moment_regions (region) VALUES ('${region}');
    WITH day AS (
      INSERT INTO moment_days (region, date, prompt_at, announced_at, told_at)
      VALUES ('${region}', (now() AT TIME ZONE 'Asia/Tokyo')::date, ${at}, ${at}, now())
      RETURNING id, date
    )
    INSERT INTO moment_people (user_id, day_id, date)
    SELECT person, day.id, day.date FROM day, unnest(ARRAY[${users}]::uuid[]) AS person
    ON CONFLICT (user_id) DO UPDATE SET day_id = excluded.day_id, date = excluded.date;
    UPDATE moment_regions SET current_day_id = (SELECT id FROM moment_days WHERE region = '${region}')
    WHERE region = '${region}';
  `);
}

/**
 * A real `region` has not had its prompt of today, whatever ran on this stack before: a region's goes out
 * once a day. The day it is on is put back to before that, with its time an hour off for the planner.
 */
export function promptNotSentToday(region: string): void {
  sql(`
    UPDATE moment_days
    SET announced_at = NULL, told_at = NULL, told_through = NULL, queued_at = NULL, sent_by = NULL,
        prompt_at = now() + interval '1 hour'
    WHERE region = '${region}' AND date >= (now() AT TIME ZONE 'UTC')::date - 1;
  `);
}
