import { base64 } from "@scure/base";
import type {
  CutoutCalls,
  CutoutFrame,
  CutoutMessage,
  CutoutSettings,
  CutoutState,
  EncodedPicture,
} from "@tokuly/cutout/protocol";
import { WORK_LIMIT } from "@tokuly/cutout/protocol";
import { randomUUID } from "expo-crypto";
import { File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useCallback, useEffect, useRef, useState } from "react";
import { WebView } from "react-native-webview";
import { CUTOUT_PAGE } from "#/generated/cutout-page";
import { useTheme } from "#/lib/theme";
import type { LocalMedia } from "./posts";

/** The web view without extra props (`features/web/web-screen.tsx`). */
const StageWebView = WebView<object>;
/** The page is a string of the app's own; it is on no server and goes nowhere. */
const PAGE = { html: CUTOUT_PAGE };

type Answer<Name extends keyof CutoutCalls> = ReturnType<CutoutCalls[Name]>;

/** The picture at the size it is cut at, for the page. A PNG or WebP keeps what is transparent. */
async function workingPicture({ uri, contentType }: LocalMedia): Promise<EncodedPicture> {
  const decoded = await ImageManipulator.manipulate(uri, { maxWidth: WORK_LIMIT }).renderAsync();
  const tall = decoded.height > WORK_LIMIT;
  const working = tall
    ? await ImageManipulator.manipulate(decoded).resize({ height: WORK_LIMIT }).renderAsync()
    : decoded;
  const clear = contentType === "image/png" || contentType === "image/webp";
  const saved = await working.saveAsync({
    format: clear ? SaveFormat.PNG : SaveFormat.JPEG,
    compress: 0.95,
    base64: true,
  });
  new File(saved.uri).delete();
  return { type: clear ? "image/png" : "image/jpeg", base64: saved.base64 ?? "" };
}

/** What the page gave back, as a file of the app's cache. */
function pictureOf(answer: EncodedPicture, of: LocalMedia, { width, height }: CutoutState) {
  const file = new File(Paths.cache, `cutout-${randomUUID()}.png`);
  file.write(base64.decode(answer.base64));
  const base = of.name.replace(/\.[^.]*$/, "") || "picture";
  return {
    uri: file.uri,
    kind: "image",
    name: `${base}.png`,
    contentType: answer.type,
    width,
    height,
  } satisfies LocalMedia;
}

/**
 * The stage of the cut-out: the canvas the web uses (`@tokuly/cutout`), in a web view, because the
 * phone's own JavaScript reads no pixels. The page is part of the app and has no network; the
 * controls around it are native and call it here.
 */
export function useCutoutStage({
  picture,
  frame,
  settings,
}: {
  picture: LocalMedia;
  frame: CutoutFrame;
  settings: CutoutSettings;
}) {
  const { colors } = useTheme();
  const web = useRef<WebView<object>>(null);
  const waiting = useRef(
    new Map<number, { resolve(value: unknown): void; reject(error: Error): void }>(),
  );
  const nextId = useRef(0);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [state, setState] = useState<CutoutState>();
  const latest = useRef(settings);
  latest.current = settings;

  const call = useCallback(
    <Name extends keyof CutoutCalls>(
      name: Name,
      ...input: Parameters<CutoutCalls[Name]>
    ): Promise<Answer<Name>> =>
      new Promise((resolve, reject) => {
        const id = ++nextId.current;
        waiting.current.set(id, { resolve: resolve as (value: unknown) => void, reject });
        // The call is data in a string literal, never code.
        const data = JSON.stringify(JSON.stringify({ id, name, input: input[0] }));
        web.current?.injectJavaScript(`window.cutout(JSON.parse(${data})); true;`);
      }),
    [],
  );

  /** A call nobody waits for: what it changes comes back as state. */
  const tell = useCallback(
    <Name extends keyof CutoutCalls>(name: Name, ...input: Parameters<CutoutCalls[Name]>) => {
      // It fails only with the page itself, which `lost` says.
      call(name, ...input).catch(() => {});
    },
    [call],
  );

  /** The page is gone (the system took its memory), and what it held with it. */
  const lost = useCallback(() => {
    setStatus("failed");
    for (const { reject } of waiting.current.values()) reject(new Error("the page is gone"));
    waiting.current.clear();
  }, []);
  // Nobody waits for a page that was taken down with its screen.
  useEffect(() => {
    const calls = waiting.current;
    return () => calls.clear();
  }, []);

  const load = async () => {
    try {
      await call("load", {
        picture: await workingPicture(picture),
        frame,
        settings: latest.current,
        checker: { light: colors.surface, dark: colors["surface-3"] },
      });
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  };

  useEffect(() => {
    if (status === "ready") tell("set", settings);
  }, [status, settings, tell]);

  const receive = (message: CutoutMessage) => {
    if (message.type === "ready") return void load();
    if (message.type === "state") return setState(message.state);
    const waiter = waiting.current.get(message.id);
    waiting.current.delete(message.id);
    if (message.type === "answer") waiter?.resolve(message.value);
    else waiter?.reject(new Error("the page could not do it"));
  };

  return {
    status,
    state,
    call,
    tell,
    /** The cut-out as a file, or null when nothing of the picture is left. */
    result: async (): Promise<LocalMedia | null> => {
      const answer = await call("export");
      return answer && state ? pictureOf(answer, picture, state) : null;
    },
    element: status !== "failed" && (
      <StageWebView
        ref={web}
        testID="cutout-page"
        source={PAGE}
        originWhitelist={["about:blank"]}
        onShouldStartLoadWithRequest={(request) => request.url === "about:blank"}
        incognito
        domStorageEnabled={false}
        sharedCookiesEnabled={false}
        thirdPartyCookiesEnabled={false}
        setSupportMultipleWindows={false}
        scrollEnabled={false}
        overScrollMode="never"
        style={{ flex: 1, backgroundColor: "transparent" }}
        onMessage={(event) => receive(JSON.parse(event.nativeEvent.data) as CutoutMessage)}
        onError={lost}
        onRenderProcessGone={lost}
        onContentProcessDidTerminate={lost}
      />
    ),
  };
}
