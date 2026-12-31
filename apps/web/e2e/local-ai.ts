import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import http from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import type { APIRequestContext } from "@playwright/test";
import { type Account, rpc } from "./support";

// The AI provider is one setting for the whole server, and the browser tests
// run in parallel: a test that points it at its local stand-in holds it
// (`holdAiProvider`) until it puts it back, so two never overwrite each other.

/**
 * Where the API reaches this machine: loopback when it runs here, the Compose
 * network's gateway when it runs in a container (set by the End to end
 * workflow). A stand-in listens on that address only.
 */
export const STUB_HOST = process.env.TOKULY_E2E_HOST_FROM_API ?? "127.0.0.1";

const ASSIST_ADMIN = "tokuly.chat.v1.AssistAdminService";
/** A holder that crashed leaves the lock behind; past this age it is taken over. */
const STALE_MS = 5 * 60_000;

/**
 * Waits until no other test of this run's server holds the AI provider, then
 * holds it. Resolves to the release.
 */
export async function holdAiProvider(): Promise<() => Promise<void>> {
  const server = process.env.TOKULY_WEB_URL ?? "http://localhost:3000";
  const name = createHash("sha256").update(server).digest("hex").slice(0, 12);
  const lock = path.join(os.tmpdir(), `tokuly-e2e-ai-${name}`);
  for (;;) {
    try {
      await fs.mkdir(lock);
      return () => fs.rm(lock, { recursive: true, force: true });
    } catch {
      const held = await fs.stat(lock).catch(() => undefined);
      if (held && Date.now() - held.mtimeMs > STALE_MS)
        await fs.rm(lock, { recursive: true, force: true });
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
}

export interface Stub {
  baseUrl: string;
  requests: { body: Record<string, unknown> }[];
  close(): Promise<void>;
}

/**
 * A local server speaking OpenAI's Chat Completions protocol, like LM Studio
 * on the operator's network. `answer` gets the text of the system prompt and
 * of the user turn and returns the JSON object to answer with; `schemas:
 * false` refuses `response_format` like a server without schema support.
 */
export async function startStub(
  answer: (system: string, prompt: string) => Record<string, unknown>,
  { schemas = true }: { schemas?: boolean } = {},
): Promise<Stub> {
  const requests: Stub["requests"] = [];
  const server = http.createServer((incoming, outgoing) => {
    let raw = "";
    incoming.on("data", (chunk) => {
      raw += chunk;
    });
    incoming.on("end", () => {
      const body = JSON.parse(raw || "{}") as Record<string, unknown>;
      requests.push({ body });
      outgoing.setHeader("content-type", "application/json");
      if (body.response_format && !schemas) {
        outgoing.statusCode = 400;
        outgoing.end(JSON.stringify({ error: "response_format is not supported" }));
        return;
      }
      // A content is a string or text parts, as OpenAI's protocol allows (the server sends parts).
      const messages = (body.messages ?? []) as { role: string; content: unknown }[];
      const system = messages.find((m) => m.role === "system" || m.role === "developer");
      const user = messages.find((m) => m.role === "user");
      const content = JSON.stringify(answer(textOf(system?.content), textOf(user?.content)));
      outgoing.end(
        JSON.stringify({
          choices: [
            {
              index: 0,
              message: {
                role: "assistant",
                content: schemas ? content : `\`\`\`json\n${content}\n\`\`\``,
              },
              finish_reason: "stop",
            },
          ],
        }),
      );
    });
  });
  await new Promise<void>((resolve) => server.listen(0, STUB_HOST, resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://${STUB_HOST}:${port}/v1`,
    requests,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

/** One request of Tokuly Bot's run, as its stand-in sees it. */
export interface BotTurn {
  system: string;
  /** The first user turn: the conversation and the question. */
  prompt: string;
  /** How many pictures came with it. */
  pictures: number;
  /** The names of the tools the bot was offered. */
  tools: string[];
  /** What the last tool returned, once the bot called one. */
  toolResult?: string;
}

export type BotReply =
  string | { call: string; with?: object } | { breaksOff: string } | { refuses: string };

/** The text of a Chat Completions content: a string, or text parts. */
function textOf(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content))
    return content.map((part) => (part as { text?: string }).text ?? "").join("");
  return "";
}

/** The pictures of a Chat Completions content, each with its bytes in it. */
function picturesIn(content: unknown): number {
  if (!Array.isArray(content)) return 0;
  return (content as { image_url?: { url?: string } }[]).filter((part) =>
    part.image_url?.url?.startsWith("data:image/jpeg;base64,"),
  ).length;
}

/**
 * A local server speaking OpenAI's Chat Completions protocol with tools, for
 * Tokuly Bot (whose runs call tools and answer in plain text). `answer`
 * returns the text to answer with, `{ call }` to call a tool first, `{ breaksOff }`: the words after
 * which the connection is gone, or `{ refuses }`: what is wrong with the request. A promise keeps the server
 * waiting for as long as the test wants.
 */
export async function startBotStub(
  answer: (turn: BotTurn) => BotReply | Promise<BotReply>,
  /** Milliseconds between two pieces of an answer. */
  pace = 20,
): Promise<Stub> {
  const requests: Stub["requests"] = [];
  const server = http.createServer((incoming, outgoing) => {
    let raw = "";
    incoming.on("data", (chunk) => {
      raw += chunk;
    });
    incoming.on("end", async () => {
      const body = JSON.parse(raw || "{}") as Record<string, unknown>;
      requests.push({ body });
      const messages = (body.messages ?? []) as { role: string; content: unknown }[];
      const tools = ((body.tools ?? []) as { function?: { name?: string } }[]).map(
        (tool) => tool.function?.name ?? "",
      );
      const toolMessages = messages.filter((message) => message.role === "tool");
      const asked = messages.find((m) => m.role === "user")?.content;
      const reply = await answer({
        system: textOf(
          messages.find((m) => m.role === "system" || m.role === "developer")?.content,
        ),
        prompt: textOf(asked),
        pictures: picturesIn(asked),
        tools,
        toolResult: toolMessages.length ? textOf(toolMessages.at(-1)?.content) : undefined,
      });
      if (typeof reply !== "string" && "refuses" in reply) {
        outgoing.writeHead(400, { "content-type": "application/json" });
        outgoing.end(JSON.stringify({ error: { message: reply.refuses } }));
        return;
      }
      // The bot's answers are streamed (`stream: true`), a few characters at a time.
      outgoing.setHeader("content-type", "text/event-stream");
      const send = (delta: object, finish: string | null = null) =>
        outgoing.write(
          `data: ${JSON.stringify({
            id: "chatcmpl-stub",
            object: "chat.completion.chunk",
            model: "local-qwen",
            choices: [{ index: 0, delta, finish_reason: finish }],
          })}\n\n`,
        );
      void (async () => {
        if (typeof reply !== "string" && "call" in reply) {
          const call = { name: reply.call, arguments: JSON.stringify(reply.with ?? {}) };
          send({
            role: "assistant",
            tool_calls: [{ index: 0, id: "call_1", type: "function", function: call }],
          });
          send({}, "tool_calls");
        } else {
          const text = typeof reply === "string" ? reply : reply.breaksOff;
          for (const piece of text.match(/.{1,4}/gsu) ?? []) {
            send({ role: "assistant", content: piece });
            await new Promise((resolve) => setTimeout(resolve, pace));
          }
          if (typeof reply !== "string") {
            outgoing.destroy();
            return;
          }
          send({}, "stop");
        }
        outgoing.end("data: [DONE]\n\n");
      })();
    });
  });
  await new Promise<void>((resolve) => server.listen(0, STUB_HOST, resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://${STUB_HOST}:${port}/v1`,
    requests,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

/** What the server asks where somebody chose nothing, as it was saved before a stand-in took its place. */
let defaultBefore = "AI_PROVIDER_UNSPECIFIED";

/**
 * Points the OpenAI-compatible provider at `stub` (through the private-host allowance) and makes it the one that is
 * asked: a server may have others from its environment, and the test's words are not for them.
 */
export async function offerStub(
  request: APIRequestContext,
  admin: Account,
  stub: Stub,
  model = "local-qwen",
): Promise<void> {
  const { instance } = await rpc<{ instance: { defaultProvider?: string } }>(
    request,
    `${ASSIST_ADMIN}/UpdateAssistProvider`,
    {
      provider: "AI_PROVIDER_OPENAI_COMPATIBLE",
      enabled: true,
      model,
      baseUrl: stub.baseUrl,
      allowPrivateHost: true,
    },
    admin,
  );
  defaultBefore = instance.defaultProvider ?? "AI_PROVIDER_UNSPECIFIED";
  await rpc(
    request,
    `${ASSIST_ADMIN}/SetDefaultAssistProvider`,
    { provider: "AI_PROVIDER_OPENAI_COMPATIBLE" },
    admin,
  );
}

/** Leaves the server as it was: no compatible provider. */
export async function withdrawStub(request: APIRequestContext, admin: Account): Promise<void> {
  await rpc(
    request,
    `${ASSIST_ADMIN}/SetDefaultAssistProvider`,
    { provider: defaultBefore },
    admin,
  ).catch(() => undefined);
  await rpc(
    request,
    `${ASSIST_ADMIN}/UpdateAssistProvider`,
    { provider: "AI_PROVIDER_OPENAI_COMPATIBLE", enabled: false, model: "", baseUrl: "" },
    admin,
  ).catch(() => undefined);
}
