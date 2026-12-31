# @tokuly/miniapp

The SDK for mini apps: web pages that open inside Tokuly from a card in a chat or a community.

Install the file `tokuly-miniapp-….tgz` of the [release](https://github.com/fa0311/better-tokuly/releases) your Tokuly
runs; it will be on npm later:

```sh
npm install https://github.com/fa0311/better-tokuly/releases/download/<tag>/<file>
```

```ts
import { connect } from "@tokuly/miniapp";

// The Tokuly your mini app opens in.
const tokuly = await connect({ hostOrigins: ["https://tokuly.example"] });

const me = await tokuly.getProfile(); // asks the person once
const friends = await tokuly.pickFriends({ max: 5 }); // they pick, each time
await tokuly.shareCard({ title: "Lunch", text: "1,200 yen each", path: "/?total=3600" });
// Up to three buttons, each opening your page at a path of its own.
await tokuly.shareCard({
  title: "Karaoke",
  buttons: [
    { label: "I can", path: "/?answer=yes" },
    { label: "I can't", path: "/?answer=no" },
  ],
});
```

- `tokuly.launch` says at which `path` you were opened (a card's `path`, or that of the button pressed), the person's `language`, and
  `inConversation`: whether a card can be shared. It can in a chat, and in a community's thread the person may reply in:
  there `shareCard` posts it as their reply.
- A command of your manifest opens a page of yours from the field of any chat and of any community's thread: with `{ name: "split", description: "Split a bill", path: "/" }`
  (`Command`), typing `/split 3000` opens `/?text=3000`. No server is needed:
  [commands](https://github.com/fa0311/better-tokuly/blob/main/docs/develop/miniapps.md#commands).
- `getProfile` needs the `profile` scope of your manifest, `pickFriends` needs `friends`. A person's `id` is theirs in your mini app only.
- A refused call throws a `BridgeError` with a `code`: `CANCELLED` when the person closed the sheet,
  `CONSENT_DENIED` when they said no, `NOT_IN_TOKULY` when the page is open in an ordinary browser tab.
- `getCurrentPosition()` is where the device is, once: `{ latitude, longitude, accuracy, timestamp }`. Tokuly asks the
  person each time; it needs no scope. `CONSENT_DENIED` is their no, `POSITION_UNAVAILABLE` a device that gives none.
- `pay({ amount, title, reference })` asks the person for coins on Tokuly's own sheet (scope `wallet:write`); it throws
  `PAYMENT_DECLINED` when they said no. Hand over what was bought from your own server, once Tokuly told it so:
  [selling something](https://github.com/fa0311/better-tokuly/blob/main/docs/develop/miniapps.md#selling-something).
- The limits (a card's title, text, path and buttons) are `LIMITS` in `@tokuly/miniapp/protocol`.

## Calling Tokuly's API

```ts
import { PlanService } from "@tokuly/miniapp/api/plans";

const session = await tokuly.authorize(["plans:read"]); // asks for what the person has not allowed yet
const { plans } = await session.client(PlanService).listPlans({});
```

- Your manifest names the scopes; ask for each when you need it. The token is renewed for you.
- `session.fetch("/tokuly.plans.v1.PlanService/ListPlans", …)` calls without a typed client.
- An application with a client secret authorises for its server: `tokuly.authorizeCode(scopes, codeChallenge)` gives
  the code to redeem there.
- `reasonOf(error)` is the reason of any refusal, the API's (`INSUFFICIENT_SCOPE`) or the bridge's (`SCOPE_NOT_REQUESTED`).

## While you build

1. Register an application on Tokuly's developer page and turn on developer mode there.
2. Save your development server's address as the launch URL, `http://127.0.0.1:5173/` for example, and open the draft.

Tokuly frames your page without an origin of its own, so your server has to answer with
`Access-Control-Allow-Origin: *`, and there are no cookies and no `localStorage`. With Vite:

```ts
export default defineConfig({ server: { cors: { origin: "*" } } });
```

Two complete mini apps to start from:
[find a date](https://github.com/fa0311/better-tokuly/tree/main/apps/miniapp-dates) and
[a small game](https://github.com/fa0311/better-tokuly/tree/main/apps/miniapp-five). From an empty folder to a page that calls the API, and how it all works:
[mini apps](https://github.com/fa0311/better-tokuly/blob/main/docs/develop/miniapps.md).
