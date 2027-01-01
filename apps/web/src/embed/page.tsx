import { common } from "@tokuly/api";
import { subjectTypeKey } from "@tokuly/core/engagement";
import type { i18n as I18n } from "i18next";
import { CalendarClock, Play, Radio } from "lucide-react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Spinner } from "#/components/ui/spinner";
import {
  type Embed,
  type EmbedKind,
  type EmbedThing,
  embedPath,
  type PlayableEmbed,
  pagePath,
} from "#/lib/playable";
import { GIVEN_ID, type Given } from "./given";
import { EmbedHeader } from "./header";

/** The files of the embed's own build (`embed.vite.ts`). */
export interface EmbedAssets {
  entry: string;
  style: string;
  /** Development: what React's refresh needs before a component of it loads. */
  preamble?: string;
}

export interface EmbedPageProps {
  embed: Embed;
  /** What was asked for, as it was asked: the only thing a closed embed says. */
  asked: Pick<EmbedThing, "kind" | "id">;
  i18n: I18n;
  nonce: string;
  assets: EmbedAssets;
  origin: string;
}

const SUBJECT: Record<EmbedKind, common.SubjectType> = {
  video: common.SubjectType.VIDEO,
  short: common.SubjectType.SHORT,
  live: common.SubjectType.LIVE_STREAM,
};

/** The device's own colours: an embed is of another site, and knows nothing of who looks at it. */
const THEME =
  'document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"';

/**
 * A press before `entry.ts` runs is not lost: the button says it is busy, and the entry goes on from
 * there. It stands before the stylesheet, which a script after it would wait for.
 */
const EARLY_PRESS =
  'addEventListener("click",(event)=>{const play=event.target.closest("#play");if(play)play.ariaBusy="true"})';

/** JSON inside a `<script>`: nothing in it may close the element. */
const scriptJson = (value: unknown): string => JSON.stringify(value).replaceAll("<", "\\u003c");

/**
 * The whole document of an embed, drawn by the server: the picture, the title and the play button stand
 * where they stay before any script has run. The player loads when somebody goes to press play
 * (`entry.ts`).
 */
export function embedDocument(props: EmbedPageProps): string {
  return `<!doctype html>${renderToStaticMarkup(<EmbedDocument {...props} />)}`;
}

function EmbedDocument({ embed, asked, i18n, nonce, assets, origin }: EmbedPageProps) {
  const thing = "thing" in embed ? embed.thing : undefined;
  const title =
    thing &&
    (thing.title ||
      i18n.t(`engagement:subjects.${subjectTypeKey(SUBJECT[thing.kind])}` as never, {
        lng: i18n.language,
      }));
  const plays = embed.state === "recording" || embed.state === "live" || embed.state === "upcoming";
  return (
    <html lang={i18n.language}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* The thing's own page is what a search should find. */}
        <meta name="robots" content="noindex" />
        <title>{title ? `${title} · Tokuly` : "Tokuly"}</title>
        {thing && <link rel="canonical" href={`${origin}${thing.page}`} />}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME }} />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant */}
        {plays && <script nonce={nonce} dangerouslySetInnerHTML={{ __html: EARLY_PRESS }} />}
        <link rel="stylesheet" href={assets.style} />
        {plays && (
          <>
            <script
              type="application/json"
              id={GIVEN_ID}
              // biome-ignore lint/security/noDangerouslySetInnerHtml: `scriptJson` lets nothing close the element
              dangerouslySetInnerHTML={{ __html: scriptJson(givenOf(embed, title ?? "", i18n)) }}
            />
            {assets.preamble && (
              <script
                type="module"
                nonce={nonce}
                // biome-ignore lint/security/noDangerouslySetInnerHtml: written by the development server
                dangerouslySetInnerHTML={{ __html: assets.preamble }}
              />
            )}
            <script type="module" src={assets.entry} />
          </>
        )}
      </head>
      <body className="h-dvh overflow-hidden">
        {plays || embed.state === "ended" ? (
          <Stage embed={embed} title={title ?? ""} i18n={i18n} />
        ) : (
          <Notice
            title={i18n.t(embed.state === "closed" ? "embed:closed" : "embed:unreachable")}
            body={i18n.t(embed.state === "closed" ? "embed:closedBody" : "embed:unreachableBody")}
          >
            {embed.state === "unreachable" && (
              <a href={embedPath(asked)} className={`${BUTTON} bg-brand text-on-brand`}>
                {i18n.t("embed:retry")}
              </a>
            )}
            <a
              href={pagePath(asked)}
              target="_blank"
              rel="noopener"
              className={`${BUTTON} bg-surface text-ink`}
            >
              {i18n.t("embed:open")}
            </a>
          </Notice>
        )}
      </body>
    </html>
  );
}

/** The words a player draws, and nothing else of its namespace. */
function givenOf(embed: PlayableEmbed, title: string, i18n: I18n): Given {
  const player = (namespace: string) => ({
    [namespace]: { player: i18n.getResource(i18n.language, namespace, "player") },
  });
  return {
    thing: embed.thing,
    title,
    language: i18n.language,
    words: {
      // The menu of the quality is the same in both players.
      ...player("video"),
      ...(embed.state === "live" ? player("live") : {}),
      embed: { onTokuly: i18n.t("embed:onTokuly") },
    },
    ...(embed.state === "recording" ? { recording: embed.recording } : {}),
    ...(embed.state === "live" ? { stream: embed.stream } : {}),
  };
}

const BUTTON =
  "pressable sticker-sm inline-flex h-11 items-center rounded-full px-5 text-sm font-black";

/** The picture with the title over it, and in the middle what can be done with it. */
function Stage({
  embed,
  title,
  i18n,
}: {
  embed: Exclude<Embed, { state: "closed" | "unreachable" }>;
  title: string;
  i18n: I18n;
}) {
  const { thing } = embed;
  return (
    <main
      id="stage"
      tabIndex={-1}
      data-state={embed.state}
      className="relative h-full overflow-hidden bg-black text-white outline-none"
    >
      <div id="cover" className="absolute inset-0">
        {thing.poster && (
          <img src={thing.poster} alt="" className="absolute inset-0 size-full object-contain" />
        )}
        {embed.state === "recording" || embed.state === "live" ? (
          <>
            <button
              type="button"
              id="play"
              aria-label={i18n.t("video:player.play")}
              className="group absolute inset-0 grid size-full place-items-center"
            >
              <span className="pressable sticker grid size-16 place-items-center rounded-full bg-brand text-on-brand [@media(max-height:8rem)]:size-11">
                <Play className="size-7 translate-x-0.5 fill-current group-aria-busy:hidden" />
                <Spinner className="hidden size-7 group-aria-busy:block" />
              </span>
            </button>
            {embed.state === "live" && (
              <span className="pointer-events-none absolute bottom-3 left-3 flex h-7 items-center gap-1.5 rounded-full bg-live px-2.5 text-xs font-black text-[#17122b] tracking-wide [@media(max-height:8rem)]:bottom-1.5 [@media(max-height:8rem)]:left-1.5">
                <Radio className="size-3.5" />
                {i18n.t("live:player.live")}
              </span>
            )}
            <p
              id="not-loaded"
              role="alert"
              hidden
              className="absolute inset-x-3 bottom-3 rounded-2xl bg-black/80 px-3 py-2 text-center text-sm font-bold"
            >
              {i18n.t("embed:notLoaded")}
            </p>
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-black/65 px-4 pt-12 pb-4 text-center">
            {embed.state === "upcoming" ? (
              <div className="w-full">
                <p className="inline-flex items-center gap-1.5 text-sm font-black">
                  <CalendarClock className="size-4" />
                  {i18n.t("live:upcoming.badge")}
                </p>
                {/* One line high from the start: the time is written in the viewer's own zone (`entry.ts`). */}
                <p className="mt-1 h-7 text-lg leading-7 font-black">
                  {embed.startsAt ? (
                    <time id="starts-at" dateTime={embed.startsAt} />
                  ) : (
                    i18n.t("live:upcoming.unscheduled")
                  )}
                </p>
              </div>
            ) : (
              <div>
                <p className="text-lg font-black">{i18n.t("embed:ended")}</p>
                <p className="mt-1 text-sm font-bold text-white/85">{i18n.t("embed:endedBody")}</p>
              </div>
            )}
          </div>
        )}
        <div className="absolute inset-x-0 top-0">
          <EmbedHeader thing={thing} title={title} onTokuly={i18n.t("embed:onTokuly")} />
        </div>
      </div>
    </main>
  );
}

/**
 * Nothing of the thing, only the way to where it may be: the same for everything that is not public. A
 * frame too low for all of it keeps the title and the way on.
 */
function Notice({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <main className="grid h-full place-items-center bg-bg p-4 text-center text-ink [@media(max-height:160px)]:p-2">
      <div>
        <h1 className="text-lg font-black [@media(max-height:160px)]:text-sm">{title}</h1>
        <p className="mt-1 text-sm font-bold text-ink-soft [@media(max-height:160px)]:hidden">
          {body}
        </p>
        <div className="mt-4 flex [@media(max-height:160px)]:mt-2 flex-wrap justify-center gap-3">
          {children}
        </div>
      </div>
    </main>
  );
}
