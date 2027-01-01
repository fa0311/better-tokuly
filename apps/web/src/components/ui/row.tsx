import { Link, type LinkProps } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { createContext, type MouseEvent, type ReactNode, use } from "react";
import type { MenuAction } from "#/components/ui/menu";
import { PlainButton } from "#/components/ui/plain-button";
import { cn } from "#/lib/cn";
import { Heading } from "./block";
import { RowMore } from "./row-more";

const InSection = createContext(false);

/**
 * Rows that belong together on a page, in one quiet box with lines between them, under a small heading.
 * A list that is the page itself has its rows bare.
 */
export function Section({
  title,
  lead,
  action,
  as: Box = "div",
  children,
  className,
  ...region
}: {
  title?: ReactNode;
  /** A line on what they are about. */
  lead?: ReactNode;
  /** A control beside the heading. */
  action?: ReactNode;
  /** The rows stand in `<li>`s: what the box is then. */
  as?: "div" | "ul" | "ol";
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  "data-testid"?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-2", className)} {...region}>
      {title && (
        <Heading level={4} lead={lead} action={action}>
          {title}
        </Heading>
      )}
      <InSection value>
        <Box className="divide-y-2 divide-line overflow-hidden rounded-card bg-surface">
          {children}
        </Box>
      </InSection>
    </section>
  );
}

export interface RowProps {
  /** Before the words: an icon, a picture, a rank. */
  leading?: ReactNode;
  title: ReactNode;
  /** The title may take two lines, where a name cut short says too little. */
  twoLines?: boolean;
  /** The title is a sentence somebody wrote (a question): all of it is shown. */
  whole?: boolean;
  /** After the title, on its line: a state, a mark. */
  badges?: ReactNode;
  /** What is said under the title, up to two lines long. */
  note?: ReactNode;
  /** Lines of their own make under that: a bar, chips, a picture. */
  below?: ReactNode;
  /** What is shown at the end: an amount, a time, a count. Pressed, it is the row that is pressed. */
  trailing?: ReactNode;
  /** The page it opens. */
  link?: LinkProps;
  /** A page outside Tokuly, or one that takes a document load. */
  href?: string;
  /** With `href`: an address a person wrote. It opens in a tab of its own and is vouched for by nobody. */
  written?: boolean;
  /** What it does, when it opens no page; with `link`, what runs before the page opens. */
  onClick?(event: MouseEvent<HTMLElement>): void;
  disabled?: boolean;
  /** With `onClick`: what was pressed is on its way (`Button`). */
  sending?: boolean;
  /** It takes something away. */
  danger?: boolean;
  /** The one that is open beside the list, or chosen in it. */
  selected?: boolean;
  /** It leads on, though a script opens it (`onClick`): the arrow of a row that opens a page. */
  leads?: boolean;
  /** Controls at the row's end, each a target of its own. */
  children?: ReactNode;
  /** What can be done to it, behind one ⋯ at the very end; none when empty. */
  menu?: MenuAction[];
  /** What the menu calls it, where the title is more than text. */
  name?: string;
  /** A row that stands alone on a page: a card one can press. */
  card?: boolean;
  className?: string;
  "aria-label"?: string;
  "data-testid"?: string;
}

/**
 * A thing in a list: what it is, a line about it, and what can be done with it. It is one link, one
 * button or neither; its own controls and the ⋯ stand after it, never inside. A person or a channel is a
 * `UserRow`. Which things are rows and which are cards: docs/develop/ui.md, "The inside of a page".
 */
export function Row({
  leading,
  title,
  twoLines,
  whole,
  badges,
  note,
  below,
  trailing,
  link,
  href,
  written,
  onClick,
  disabled,
  sending,
  danger,
  selected,
  leads,
  children,
  menu,
  name = typeof title === "string" ? title : "",
  card,
  className,
  "aria-label": label,
  "data-testid": testId,
}: RowProps) {
  const grouped = use(InSection);
  const opens = link !== undefined || href !== undefined;
  const pressed = opens || onClick !== undefined;
  const words = (
    <span
      className={cn(
        "min-w-0 font-bold",
        whole
          ? "leading-snug break-words"
          : twoLines
            ? "line-clamp-2 leading-snug break-words"
            : "truncate",
      )}
    >
      <bdi>{title}</bdi>
    </span>
  );
  const body = (
    <>
      {leading}
      <span className="flex min-w-0 flex-1 flex-col text-start">
        {badges ? (
          <span className="flex min-w-0 items-center gap-1.5">
            {words}
            {badges}
          </span>
        ) : (
          words
        )}
        {note && (
          <span className="line-clamp-2 text-sm break-words text-ink-soft">
            <bdi>{note}</bdi>
          </span>
        )}
        {below}
      </span>
      {trailing}
      {(leads ?? (opens && (grouped || card))) && (
        <ChevronRight className="size-5 shrink-0 text-ink-faint rtl:scale-x-[-1]" />
      )}
    </>
  );
  const after = Boolean(children) || Boolean(menu?.length);
  const shape = cn(
    "min-h-11 items-center gap-3",
    grouped ? "px-4 py-3" : card ? "rounded-card p-4" : "rounded-2xl px-3 py-2.5",
  );
  const look = cn(
    danger && "text-danger",
    selected && "bg-brand-soft",
    card && "sticker bg-surface",
    className,
  );
  const target = cn(
    "flex w-full min-w-0",
    shape,
    pressed && !selected && "transition-colors hover:bg-surface-2",
    card && pressed && !after && "pressable",
    (disabled || sending) && "opacity-60",
    after ? "flex-1" : look,
  );
  const own = { "aria-label": label, "data-testid": after ? undefined : testId, className: target };
  const row = link ? (
    <Link
      {...link}
      {...own}
      onClick={onClick}
      disabled={disabled}
      aria-current={selected ? "page" : undefined}
    >
      {body}
    </Link>
  ) : href !== undefined ? (
    <a
      {...own}
      href={href}
      onClick={onClick}
      {...(written && { target: "_blank", rel: "noopener noreferrer nofollow ugc" })}
    >
      {body}
    </a>
  ) : onClick ? (
    <PlainButton
      {...own}
      onClick={onClick}
      disabled={disabled}
      sending={sending}
      aria-pressed={selected}
    >
      {body}
    </PlainButton>
  ) : (
    <div {...own}>{body}</div>
  );
  if (!after) return row;
  return (
    <div
      data-testid={testId}
      className={cn("flex min-w-0 items-center gap-1 pe-2", !grouped && "rounded-2xl", look)}
    >
      {row}
      {children}
      <RowMore name={name} menu={menu} />
    </div>
  );
}
