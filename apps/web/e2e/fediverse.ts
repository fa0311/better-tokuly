import { createHash, generateKeyPairSync, randomUUID, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { outsideOrigin } from "./outside";

/**
 * A server of the fediverse on this machine, as the federation tests need
 * one: WebFinger, an actor with its own key, an inbox that keeps what
 * arrives, pictures (an avatar, a photo), and signed posts to the app's
 * inboxes (draft-cavage HTTP Signatures, RSA-SHA256, as Mastodon and
 * Misskey sign).
 *
 * The API reaches it on loopback, so it only works against an API on this
 * machine started with `TOKULY_FEDERATION_ENABLED=true` and
 * `TOKULY_FEDERATION_ALLOW_LOOPBACK=true`, or against a release that federates, from outside
 * (`outside.ts`); `TOKULY_E2E_API_URL` is where it
 * posts (the API itself: the web dev server does not forward `/ap`). Its
 * pictures are handed out through the API's image proxy, which never
 * fetches from loopback, so they show only from outside.
 */
export interface Fediverse {
  host: string;
  /** The host with its scheme. */
  origin: string;
  actor(name: string): string;
  /** Activities that arrived, oldest first. */
  received: Record<string, unknown>[];
  /** Posts `activity` to the app's shared inbox, signed as `name`. */
  post(name: string, activity: Record<string, unknown>): Promise<number>;
  /** `from`'s document says it moved to `to` (`movedTo`); `confirmed`: `to`'s names it (`alsoKnownAs`). */
  move(from: string, to: string, confirmed: boolean): void;
  /** `name` says that the account `actor` is its owner's too (`alsoKnownAs`), or no longer does. */
  alias(name: string, actor: string | undefined): void;
  /** The server suspends `name` as Mastodon does (its document shows nothing of it), or ends that. */
  suspend(name: string, suspended: boolean): void;
  /** Its inboxes refuse everything (401), as they do from a server they suspended, or no longer. */
  refuse(refusing: boolean): void;
  /** The actor document of `name`, as this server hands it out. */
  document(name: string): Record<string, unknown>;
  close(): Promise<void>;
}

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PUBLIC_PEM = publicKey.export({ type: "spki", format: "pem" }).toString();
const FILES: Record<string, [string, Buffer]> = {
  "/avatar.jpg": [
    "image/jpeg",
    readFileSync(new URL("./fixtures/remote-avatar.jpg", import.meta.url)),
  ],
  "/photo.jpg": [
    "image/jpeg",
    readFileSync(new URL("./fixtures/remote-photo.jpg", import.meta.url)),
  ],
  "/clip.mp4": ["video/mp4", readFileSync(new URL("./fixtures/remote-clip.mp4", import.meta.url))],
  "/emoji.png": [
    "image/png",
    readFileSync(new URL("./fixtures/remote-emoji.png", import.meta.url)),
  ],
};

export async function startFediverse(apiUrl: string, appHost: string): Promise<Fediverse> {
  const received: Record<string, unknown>[] = [];
  let base = "";
  let refusing = false;
  const actor = (name: string) => `${base}/users/${name}`;
  const says = new Map<string, Record<string, unknown>>();
  const document = (name: string) => ({
    "@context": ["https://www.w3.org/ns/activitystreams", "https://w3id.org/security/v1"],
    id: actor(name),
    type: "Person",
    preferredUsername: name,
    name: `${name} :sunset: 🌏`,
    summary: "<p>ほかのサーバーから<script>alert(1)</script>こんにちは</p>",
    inbox: `${actor(name)}/inbox`,
    url: `${base}/@${name}`,
    icon: { type: "Image", mediaType: "image/jpeg", url: `${base}/avatar.jpg` },
    image: { type: "Image", mediaType: "image/jpeg", url: `${base}/photo.jpg` },
    attachment: [
      { type: "PropertyValue", name: "好きなもの", value: "夕焼け :sunset:" },
      {
        type: "PropertyValue",
        name: "Web",
        value: '<a href="https://example.org/">example.org</a>',
      },
    ],
    tag: [{ type: "Emoji", name: ":sunset:", icon: { type: "Image", url: `${base}/emoji.png` } }],
    publicKey: { id: `${actor(name)}#main-key`, owner: actor(name), publicKeyPem: PUBLIC_PEM },
    ...says.get(name),
  });
  const server = http.createServer((incoming, outgoing) => {
    let raw = "";
    incoming.on("data", (chunk) => {
      raw += chunk;
    });
    incoming.on("end", () => {
      const url = new URL(incoming.url ?? "/", base);
      const json = (body: unknown, type = "application/activity+json") => {
        outgoing.setHeader("content-type", type);
        outgoing.end(JSON.stringify(body));
      };
      if (url.pathname === "/.well-known/webfinger") {
        const name = url.searchParams.get("resource")?.match(/^acct:([^@]+)@/)?.[1] ?? "";
        return json(
          {
            subject: url.searchParams.get("resource"),
            links: [{ rel: "self", type: "application/activity+json", href: actor(name) }],
          },
          "application/jrd+json",
        );
      }
      const file = FILES[url.pathname];
      if (file) {
        outgoing.setHeader("content-type", file[0]);
        return outgoing.end(file[1]);
      }
      const name = url.pathname.match(/^\/users\/([^/]+)(\/inbox)?$/);
      if (name && incoming.method === "POST" && refusing) {
        outgoing.statusCode = 401;
        return outgoing.end();
      }
      if (name && incoming.method === "POST") {
        received.push(JSON.parse(raw || "{}") as Record<string, unknown>);
        outgoing.statusCode = 202;
        return outgoing.end();
      }
      if (name?.[1]) return json(document(name[1]));
      outgoing.statusCode = 404;
      outgoing.end();
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  base = outsideOrigin(`http://127.0.0.1:${port}`);

  const post = async (from: string, activity: Record<string, unknown>) => {
    const body = JSON.stringify(activity);
    const date = new Date().toUTCString();
    const digest = `SHA-256=${createHash("sha256").update(body).digest("base64")}`;
    const signed = `(request-target): post /ap/inbox\nhost: ${appHost}\ndate: ${date}\ndigest: ${digest}`;
    const signature = sign("sha256", Buffer.from(signed), privateKey).toString("base64");
    // Not `fetch`: it sends its own Host, and the signature covers the one the app is known by.
    const target = new URL(`${apiUrl}/ap/inbox`);
    return new Promise<number>((resolve, reject) => {
      const sent = http.request(
        {
          host: target.hostname,
          port: target.port,
          path: target.pathname,
          method: "POST",
          headers: {
            host: appHost,
            date,
            digest,
            "content-type": "application/activity+json",
            "content-length": Buffer.byteLength(body),
            signature: `keyId="${actor(from)}#main-key",algorithm="rsa-sha256",headers="(request-target) host date digest",signature="${signature}"`,
          },
        },
        (response) => {
          response.resume();
          resolve(response.statusCode ?? 0);
        },
      );
      sent.on("error", reject);
      sent.end(body);
    });
  };

  return {
    host: new URL(base).host,
    origin: base,
    actor,
    received,
    post,
    document,
    refuse: (on) => {
      refusing = on;
    },
    move: (from, to, confirmed) => {
      says.set(from, { movedTo: actor(to) });
      if (confirmed) says.set(to, { alsoKnownAs: [actor(from)] });
    },
    alias: (name, actor) => {
      if (actor) says.set(name, { alsoKnownAs: [actor] });
      else says.delete(name);
    },
    suspend: (name, suspended) => {
      if (suspended)
        says.set(name, {
          suspended: true,
          name: "",
          summary: "",
          icon: null,
          image: null,
          tag: [],
        });
      else says.delete(name);
    },
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

/** A public post of `name`'s, its content HTML as servers send it. */
export function publicNote(fediverse: Fediverse, name: string, content: string) {
  const id = randomUUID();
  return {
    id: `${fediverse.actor(name)}/statuses/${id}`,
    type: "Note",
    attributedTo: fediverse.actor(name),
    content,
    published: new Date().toISOString(),
    url: `${fediverse.origin}/@${name}/${id}`,
    to: ["https://www.w3.org/ns/activitystreams#Public"],
    cc: [`${fediverse.actor(name)}/followers`],
  };
}

/** A public poll of `name`'s (`Question`), one answer, as Mastodon writes it: the choices and their votes. */
export function question(
  fediverse: Fediverse,
  name: string,
  content: string,
  choices: Record<string, number>,
) {
  return {
    ...publicNote(fediverse, name, content),
    type: "Question",
    endTime: new Date(Date.now() + 3 * 86_400_000).toISOString(),
    votersCount: Object.values(choices).reduce((sum, votes) => sum + votes, 0),
    oneOf: options(choices),
  };
}

/** The choices of a `Question` with the votes each has. */
export function options(choices: Record<string, number>) {
  return Object.entries(choices).map(([name, votes]) => ({
    type: "Note",
    name,
    replies: { type: "Collection", totalItems: votes },
  }));
}

/** `name`'s vote for `choice` in the poll `question` of `author`, as Mastodon sends it: to the author alone. */
export function vote(
  fediverse: Fediverse,
  name: string,
  asked: { question: string; author: string },
  choice: string,
) {
  const id = `${fediverse.actor(name)}#votes/${randomUUID()}`;
  return {
    "@context": "https://www.w3.org/ns/activitystreams",
    id: `${id}/activity`,
    type: "Create",
    actor: fediverse.actor(name),
    to: asked.author,
    object: {
      id,
      type: "Note",
      name: choice,
      attributedTo: fediverse.actor(name),
      inReplyTo: asked.question,
      to: asked.author,
    },
  };
}

/** The stand-in's photo as a post's attachment, described by `alt`. */
export function photo(fediverse: Fediverse, alt: string) {
  return {
    type: "Document",
    mediaType: "image/jpeg",
    url: `${fediverse.origin}/photo.jpg`,
    name: alt,
    width: 960,
    height: 640,
  };
}

/** The stand-in's video clip as a post's attachment, described by `alt`. */
export function clip(fediverse: Fediverse, alt: string) {
  return {
    type: "Document",
    mediaType: "video/mp4",
    url: `${fediverse.origin}/clip.mp4`,
    name: alt,
    width: 480,
    height: 320,
  };
}

/** `type` of `object` by `name`, as an activity. */
export function activity(fediverse: Fediverse, name: string, type: string, object: unknown) {
  return {
    "@context": "https://www.w3.org/ns/activitystreams",
    id: `${fediverse.actor(name)}/activities/${randomUUID()}`,
    type,
    actor: fediverse.actor(name),
    object,
  };
}
