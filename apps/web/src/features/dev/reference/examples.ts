/** Example calls for a method, as text to show and copy. */

const pretty = (body: unknown) => JSON.stringify(body, null, 2);

/** `text` indented by `spaces`, except its first line. */
const indentRest = (text: string, spaces: number) =>
  text.replaceAll("\n", `\n${" ".repeat(spaces)}`);

/** A `curl` call of the method. The token comes from `$TOKULY_TOKEN`, never from the page. */
export function curlExample(url: string, body: unknown, authenticated: boolean): string {
  // A single quote cannot be escaped inside single quotes: close, escape, reopen.
  const data = pretty(body).replaceAll("'", "'\\''");
  return [
    `curl ${url} \\`,
    ...(authenticated ? ['  -H "Authorization: Bearer $TOKULY_TOKEN" \\'] : []),
    '  -H "Content-Type: application/json" \\',
    `  -d '${data}'`,
  ].join("\n");
}

/** The same call with `fetch`, reading the error reason from its header. */
export function typescriptExample(url: string, body: unknown, authenticated: boolean): string {
  return [
    `const response = await fetch("${url}", {`,
    '  method: "POST",',
    "  headers: {",
    // biome-ignore lint/suspicious/noTemplateCurlyInString: the example is code, shown as text.
    ...(authenticated ? ["    Authorization: `Bearer ${process.env.TOKULY_TOKEN}`,"] : []),
    '    "Content-Type": "application/json",',
    "  },",
    `  body: JSON.stringify(${indentRest(pretty(body), 2)}),`,
    "});",
    "if (!response.ok) {",
    "  // A stable code such as INSUFFICIENT_SCOPE; the body has the details.",
    '  throw new Error(response.headers.get("x-tokuly-error") ?? response.statusText);',
    "}",
    "const data = await response.json();",
  ].join("\n");
}

/** Checking the signature of a webhook delivery (npm: standardwebhooks). */
export const WEBHOOK_VERIFY_EXAMPLE = `import { Webhook } from "standardwebhooks";

// secret: "whsec_…". headers: those of the request.
// body: its text exactly as it came, before any JSON.parse.
export function read(secret: string, headers: Record<string, string>, body: string) {
  // Throws when the signature is wrong or more than five minutes old.
  return new Webhook(secret).verify(body, headers);
}`;

/** The one step that proves a host: a receiver that answers the challenge, as a `fetch` handler. */
export const WEBHOOK_CHALLENGE_EXAMPLE = `import { Webhook } from "standardwebhooks";

// secret: "whsec_…" of the webhook this address belongs to.
export async function receive(secret: string, request: Request): Promise<Response> {
  const webhook = new Webhook(secret);
  const challenge = request.headers.get("webhook-challenge");
  if (challenge) {
    // Not an event: answer, and do nothing else.
    const answer = webhook.endpointVerificationResponse(challenge);
    return new Response(null, {
      status: 204,
      headers: { "webhook-challenge-response": answer },
    });
  }
  const event = webhook.verify(await request.text(), Object.fromEntries(request.headers));
  // … do something with the event
  return new Response(null, { status: 204 });
}`;
