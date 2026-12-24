// Tells the stand-in between the app and the server (`node maestro/checked.mjs`, at CHECKED) which
// CHECK its ready uploads are in, or, with PROMPT, that this account's prompt for a moment came.
const said = typeof PROMPT === "undefined" ? { check: CHECK } : { userId: PROMPT };
const path = typeof PROMPT === "undefined" ? "checked" : "prompt";
const response = http.post(`${CHECKED}/${path}`, { body: JSON.stringify(said) });
if (!response.ok) throw new Error(`${path}: ${response.status} ${response.body}`);
