import { type ReactNode, useRef } from "react";
import { type HostInstance, Text, View } from "react-native";
import { FillsDown } from "#/components/held";
import { ShortText } from "#/components/short-text";
import { Card } from "./card";
import { useStandsOnTop } from "./stands-on-top";

const LEVELS = {
  1: "text-2xl text-ink",
  2: "text-lg text-ink",
  3: "text-base text-ink",
  4: "text-sm text-ink-soft",
} as const;

const IN_LINE = { fills: "min-w-0 flex-1", shrinks: "min-w-0 shrink" } as const;

/**
 * A heading inside a screen, whose own name is in its header. By level: 1 is the name of the one thing the
 * screen shows, 2 a block of the page, 3 a card, a sheet or a part of a block, 4 a group of rows (`Section`
 * has it).
 */
export function Heading({
  level = 2,
  icon,
  lead,
  action,
  oneLine,
  centered,
  inLine,
  selectable,
  children,
  testID,
}: {
  level?: keyof typeof LEVELS;
  icon?: ReactNode;
  /** A line under it: what the block is about. */
  lead?: string;
  /** At its end: a link to more, a control, or a word on it. */
  action?: ReactNode;
  /** Cut short instead of wrapped (a name somebody gave). */
  oneLine?: boolean;
  /** Over the middle of a sheet. */
  centered?: boolean;
  /** In a line with other things: it takes what they leave (`fills`), or gives way to them (`shrinks`). */
  inLine?: keyof typeof IN_LINE;
  /** Words somebody wrote, which a long press selects. */
  selectable?: boolean;
  children: ReactNode;
  testID?: string;
}) {
  const middle = centered ? "text-center" : "";
  const box = useRef<HostInstance>(null);
  // Where the page has no header, the toasts hang under its title as they would under one.
  const onLayout = useStandsOnTop(box, { as: level === 1 ? "title" : "nothing" });
  return (
    <View
      ref={box}
      collapsable={false}
      onLayout={onLayout}
      className={`flex-row justify-between gap-3 ${lead ? "items-end" : "items-center"} ${inLine ? IN_LINE[inLine] : ""}`}
    >
      {/* As wide as its words: a heading also stands in a line with other things. */}
      <View className={`min-w-0 ${centered ? "flex-1" : "shrink"}`}>
        <View className={`flex-row items-center gap-2 ${centered ? "justify-center" : ""}`}>
          {icon}
          <ShortText
            testID={testID}
            accessibilityRole="header"
            selectable={selectable}
            numberOfLines={oneLine ? 1 : undefined}
            className={`shrink font-black ${LEVELS[level]} ${middle}`}
          >
            {children}
          </ShortText>
        </View>
        {lead && <Text className={`text-sm leading-5 text-ink-soft ${middle}`}>{lead}</Text>}
      </View>
      {typeof action === "string" ? (
        <Text className="text-sm font-bold text-ink-soft">{action}</Text>
      ) : (
        action
      )}
    </View>
  );
}

/** A block of a page under its heading. `card`: a panel of its own. */
export function Block({
  title,
  level,
  icon,
  lead,
  action,
  card,
  children,
  testID,
}: {
  title: string;
  level?: 2 | 3;
  icon?: ReactNode;
  lead?: string;
  action?: ReactNode;
  card?: boolean;
  children: ReactNode;
  testID?: string;
}) {
  const inside = (
    <>
      <Heading level={level} icon={icon} lead={lead} action={action}>
        {title}
      </Heading>
      <FillsDown>{children}</FillsDown>
    </>
  );
  return card ? (
    <Card testID={testID} className="gap-3 p-4">
      {inside}
    </Card>
  ) : (
    <View testID={testID} className="gap-3">
      {inside}
    </View>
  );
}
