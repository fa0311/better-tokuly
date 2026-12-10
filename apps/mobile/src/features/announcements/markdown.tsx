import { isOwnLink, ownLinkPath } from "@tokuly/core/links";
import * as WebBrowser from "expo-web-browser";
import type { ReactNode } from "react";
import { useMemo } from "react";
import {
  type ImageStyle,
  Linking,
  Pressable,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from "react-native";
import { type MarkedStyles, Renderer, useMarkdown } from "react-native-marked";
import { openPath } from "#/features/history/open";
import { mediaUrl, SERVER_URL } from "#/lib/config";
import { type Colors, useTheme } from "#/lib/theme";

/** An address a link may point to: the web, mail, or a page of the app. */
export function safeHref(url: string): string | undefined {
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) return trimmed;
  return /^\/(?!\/)/.test(trimmed) ? trimmed : undefined;
}

/** An address an image may load from: the web or this server. */
export function safeImageSrc(url: string): string | undefined {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return /^\/(?!\/)/.test(trimmed) ? mediaUrl(trimmed) : undefined;
}

/** A page of this server opens as a screen of the app; everything else leaves it. */
export function openLink(href: string): void {
  if (href.startsWith("/")) openPath(href);
  else if (isOwnLink(href, SERVER_URL)) openPath(ownLinkPath(href));
  else if (/^mailto:/i.test(href)) void Linking.openURL(href).catch(() => {});
  else void WebBrowser.openBrowserAsync(href);
}

/**
 * The library's renderer, with the two things a text may not decide: where a link goes and
 * where an image loads from. An address the app will not follow leaves its label as text; an
 * image it will not load leaves its description. Raw HTML stays the text it is (the library
 * never interprets it).
 */
class SafeRenderer extends Renderer {
  private count = 0;
  private readonly next = () => `safe-${this.count++}`;

  override link(children: string | ReactNode[], href: string, styles?: TextStyle): ReactNode {
    const target = safeHref(href);
    if (!target) return <Text key={this.next()}>{children}</Text>;
    return (
      <Text
        key={this.next()}
        accessibilityRole="link"
        onPress={() => openLink(target)}
        style={styles}
      >
        {children}
      </Text>
    );
  }

  override image(uri: string, alt?: string, style?: ImageStyle, title?: string): ReactNode {
    const source = safeImageSrc(uri);
    if (!source) return <Text key={this.next()}>{alt ?? ""}</Text>;
    return super.image(source, alt, style, title);
  }

  /**
   * A table of up to three columns shares the width of the text; the library gives every column
   * a fixed part of the window and scrolls sideways, which cuts a two-column table for nothing.
   * A wider table keeps the library's sideways scroll.
   */
  override table(
    header: ReactNode[][],
    rows: ReactNode[][][],
    tableStyle?: ViewStyle,
    rowStyle?: ViewStyle,
    cellStyle?: ViewStyle,
  ): ReactNode {
    if (header.length > 3) return super.table(header, rows, tableStyle, rowStyle, cellStyle);
    const line = { borderColor: tableStyle?.borderColor, borderWidth: 1 };
    return (
      <View key={this.next()} style={[tableStyle, { borderWidth: 1 }]}>
        {[header, ...rows].map((cells) => (
          <View key={this.next()} style={[rowStyle, { flexDirection: "row" }]}>
            {cells.map((cell) => (
              <View key={this.next()} style={[cellStyle, line, { flex: 1 }]}>
                {cell}
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  }

  override linkImage(
    href: string,
    imageUrl: string,
    alt?: string,
    style?: ImageStyle,
    title?: string,
  ): ReactNode {
    const image = this.image(imageUrl, alt, style, title);
    const target = safeHref(href);
    if (!target) return image;
    return (
      <Pressable key={this.next()} accessibilityRole="link" onPress={() => openLink(target)}>
        {image}
      </Pressable>
    );
  }
}

/** The web's Markdown look in the app's tokens: headings one level below the page title. */
const stylesOf = (colors: Colors): MarkedStyles => {
  const text = { color: colors.ink, fontSize: 16, lineHeight: 26 };
  const heading = { color: colors.ink, fontWeight: "900" as const, borderBottomWidth: 0 };
  const minor = { ...heading, fontSize: 16, lineHeight: 24, marginTop: 14, marginBottom: 4 };
  return {
    text,
    em: text,
    strong: { ...text, fontWeight: "900" },
    strikethrough: { ...text, color: colors["ink-soft"] },
    paragraph: { paddingVertical: 6 },
    link: {
      ...text,
      fontStyle: "normal",
      fontWeight: "700",
      color: colors.brand,
      textDecorationLine: "underline",
    },
    blockquote: {
      borderLeftColor: colors.brand,
      borderLeftWidth: 4,
      paddingLeft: 14,
      marginVertical: 6,
      opacity: 1,
    },
    h1: { ...heading, fontSize: 20, lineHeight: 28, marginTop: 20, marginBottom: 6 },
    h2: { ...heading, fontSize: 18, lineHeight: 26, marginTop: 18, marginBottom: 6 },
    h3: minor,
    h4: minor,
    h5: minor,
    h6: minor,
    codespan: {
      ...text,
      fontStyle: "normal",
      fontFamily: "monospace",
      fontSize: 14,
      backgroundColor: colors["surface-2"],
    },
    code: { backgroundColor: colors["surface-2"], borderRadius: 16, padding: 14 },
    codeText: { ...text, fontFamily: "monospace", fontSize: 14, lineHeight: 22 },
    hr: { borderBottomColor: colors.line, borderBottomWidth: 2, marginVertical: 18 },
    li: text,
    image: { borderRadius: 16, marginVertical: 6 },
    table: { borderColor: colors.line, borderWidth: 2, marginVertical: 6 },
    tableRow: { borderColor: colors.line },
    tableCell: { padding: 8 },
  };
};

/**
 * A Markdown text (an announcement's body), as the web's `Markdown` draws it: CommonMark with
 * GitHub's additions, a line break kept as one, nothing in the text interpreted as markup.
 * Parsed and drawn by `react-native-marked`; the blocks come back as elements for the page's
 * own scroll view.
 */
export function Markdown({ source, testID }: { source: string; testID?: string }) {
  const { colors, dark } = useTheme();
  const renderer = useMemo(() => new SafeRenderer({ selectable: true }), []);
  const styles = useMemo(() => stylesOf(colors), [colors]);
  const blocks = useMarkdown(source, { renderer, styles, colorScheme: dark ? "dark" : "light" });
  return <View testID={testID}>{blocks}</View>;
}
