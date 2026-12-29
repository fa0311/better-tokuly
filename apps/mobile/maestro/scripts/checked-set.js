// Tells the stand-in between the app and the server (`node maestro/checked.mjs`, at CHECKED) which
// CHECK its ready uploads are in, with PROMPT that this account's prompt for a moment came, or with AWAY
// ("yes", "no") whether the server is out of reach.
const [path, said] =
  typeof PROMPT !== "undefined"
    ? ["prompt", { userId: PROMPT }]
    : typeof AWAY !== "undefined"
      ? ["away", { away: AWAY === "yes" }]
      : ["checked", { check: CHECK }];
const response = http.post(`${CHECKED}/${path}`, { body: JSON.stringify(said) });
if (!response.ok) throw new Error(`${path}: ${response.status} ${response.body}`);
