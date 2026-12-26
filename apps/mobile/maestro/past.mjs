// Makes posts of the flow about echoes old: no API posts into the past.
//   TOKULY_E2E_DATABASE_URL=… node apps/mobile/maestro/past.mjs [port]      (default 58097)
//   POST /past {"userId": "…", "days": 5}
// Everything that account put on the map happened so many days ago. The flow is run with
// `--env PAST=http://localhost:58097`.
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { json } from "node:stream/consumers";

const port = Number(process.argv[2] ?? 58097);
const database = process.env.TOKULY_E2E_DATABASE_URL;
if (!database) throw new Error("TOKULY_E2E_DATABASE_URL names the stack's database");

const psql = (query, values) =>
  execFileSync(
    "psql",
    [
      database,
      "-qAtX",
      "-v",
      "ON_ERROR_STOP=1",
      ...Object.entries(values).flatMap(([name, value]) => ["-v", `${name}=${value}`]),
    ],
    { input: query, encoding: "utf8" },
  ).trim();

createServer(async (request, response) => {
  try {
    const { userId, days } = await json(request);
    const aged = psql(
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
