import type { ReactNode } from "react";
import { Text, type TextProps } from "react-native";
import { keptWhole } from "#/lib/phrases";

/**
 * As many letters as a title has: two lines of a small phone. All but a handful of the titles in our own strings are
 * shorter. What is longer is a text to read, which fills its lines as Japanese does in print, and is not taken apart
 * into phrases each time it is new.
 */
const MOST = 30;

/**
 * A text that names a thing or says one short thing: a heading, the title of a card, a row, a sheet. Its Japanese goes
 * on to the next line between phrases, as on the web, and is said and found as it is written. What is copied
 * (`selectable`) and what has one line anyway is drawn as it is.
 */
export function ShortText({
  children,
  accessibilityLabel,
  ...props
}: Omit<TextProps, "children"> & { children: ReactNode }) {
  const words = typeof children === "string" ? children : undefined;
  const drawn =
    words !== undefined && words.length <= MOST && !props.selectable && props.numberOfLines !== 1
      ? keptWhole(words)
      : children;
  return (
    <Text
      {...props}
      accessibilityLabel={accessibilityLabel ?? (drawn === children ? undefined : words)}
    >
      {drawn}
    </Text>
  );
}
