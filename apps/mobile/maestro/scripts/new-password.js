// Says that the flow has just given its account `output.handle` the password NEW_PASSWORD, by hand, in the app: signs
// in with it once, with the header `signed-up.js` sends. `tools/dev/flow-accounts.mjs` deletes the account with it.
const response = http.post(`${SERVER}/api/tokuly.identity.v1.AuthService/SignIn`, {
  headers: { "content-type": "application/json", "x-tokuly-made-by-flow": "password" },
  body: JSON.stringify({
    identifier: `${output.handle}@e2e.tokuly.test`,
    password: NEW_PASSWORD,
  }),
});
if (!response.ok) throw new Error(`SignIn: ${response.status} ${response.body}`);
