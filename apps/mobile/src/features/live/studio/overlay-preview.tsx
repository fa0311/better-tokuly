import { encodeOverlayDraft, OVERLAY_DRAFT, type OverlayDraft } from "@tokuly/core/live";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { Button } from "#/components/button";
import { SERVER_URL } from "#/lib/config";

/** The web view without extra props (`features/web/web-screen.tsx`). */
const PreviewWebView = WebView<object>;
const PAGE = `${SERVER_URL}/overlay/preview`;

/** Puts the draft on the page and says so; the string is data in a string literal, never code. */
const hand = (encoded: string) =>
  `window[${JSON.stringify(OVERLAY_DRAFT)}] = ${JSON.stringify(encoded)};` +
  `window.dispatchEvent(new Event(${JSON.stringify(OVERLAY_DRAFT)})); true;`;

/**
 * A widget as OBS would draw it, with made-up content, following the form before anything is
 * saved. A widget is a web page styled by CSS, so it is drawn by the web's own page
 * (`/overlay/preview`), which holds nothing of anyone and needs no sign-in.
 */
export function OverlayPreview({ draft }: { draft: OverlayDraft }) {
  const { t } = useTranslation(["live", "common"]);
  const web = useRef<WebView<object>>(null);
  const encoded = encodeOverlayDraft(draft);
  const latest = useRef(encoded);
  latest.current = encoded;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    web.current?.injectJavaScript(hand(encoded));
  }, [encoded]);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("overlays.preview")}
      testID="overlay-preview"
      // Dark, for whatever the broadcast shows behind the widget.
      className="h-72 overflow-hidden rounded-2xl border-2 border-ink bg-[#3d3852]"
    >
      {failed ? (
        <View className="flex-1 items-center justify-center gap-3">
          <Text className="text-sm font-bold text-white">{t("common:errors.generic")}</Text>
          <Button center size="sm" variant="secondary" onPress={() => setFailed(false)}>
            {t("common:actions.retry")}
          </Button>
        </View>
      ) : (
        <PreviewWebView
          ref={web}
          source={{ uri: PAGE }}
          incognito
          sharedCookiesEnabled={false}
          thirdPartyCookiesEnabled={false}
          // A picture, not a page: nothing in it is pressed, and it leads nowhere.
          pointerEvents="none"
          setSupportMultipleWindows={false}
          onShouldStartLoadWithRequest={(request) => request.url === PAGE}
          style={{ backgroundColor: "transparent" }}
          // What was typed while the page loaded is handed over once it is there.
          onLoadEnd={() => web.current?.injectJavaScript(hand(latest.current))}
          onError={() => setFailed(true)}
          onHttpError={() => setFailed(true)}
          // The system took the web view's process (memory): the page is gone.
          onRenderProcessGone={() => setFailed(true)}
          onContentProcessDidTerminate={() => setFailed(true)}
        />
      )}
    </View>
  );
}
