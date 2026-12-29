// Makes posts of the flow about echoes old: no API posts into the past.
//   node apps/mobile/maestro/past.mjs [port]      (default 58097; the database as apps/web/e2e/database.ts finds it)
//   POST /past {"userId": "…", "days": 5}
// Everything that account put on the map happened so many days ago. The flow is run with
// `--env PAST=http://localhost:58097`.
import { createServer } from "node:http";
import { json } from "node:stream/consumers";
import { sql } from "../../web/e2e/database.ts";

const port = Number(process.argv[2] ?? 58097);
createServer(async (request, response) => {
  try {
    const { userId, days } = await json(request);
    const aged = sql(
      `UPDATE geo_wheres SET at = now() - make_interval(days => :'days'::int) WHERE owner_id = :'user';
       UPDATE activities a SET occurred_at = w.at FROM geo_wheres w
         WHERE w.id = a.where_id AND a.user_id = :'user' RETURNING 1;`,
      { user: String(userId), days: Number(days) },
    );
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ aged: aged === "" ? 0 : aged.split("\n").length }));
  } catch (error) {
    response.writeHead(500, { "content-type": "text/plain" });
    response.end(String(error));
  }
}).listen(port, "127.0.0.1", () => console.log(`the past is on http://127.0.0.1:${port}`));
