import type { IdentityProps, PersonRole } from "@tokuly/core/identity";
import { type ReactNode, Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";
import type { AvatarProps } from "#/components/ui/avatar";
import type { MenuAction } from "#/components/ui/menu";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { UserFace } from "./face";
import { useIdentity, useNameOf } from "./held";
import { MoreButton } from "./more-button";
import { UserHandle, UserName } from "./name";
import { RoleChip } from "./role";

/** Only rows that offer something need the menu, and rows stand in the layout: it comes after them. */
const RowMenu = onDemand(() => import("./row-menu").then((module) => module.RowMenu));

export interface UserRowProps extends IdentityProps {
  /** Before the face (a rank, a medal). */
  leading?: ReactNode;
  /** What the viewer calls them: the name of the row, with their own name after the handle. */
  nickname?: string;
  /** The row is the viewer's own: 「（あなた）」 after the name. */
  you?: boolean;
  /** What they are in this room, as a chip after the name. */
  personRole?: PersonRole;
  /** After the name and the role, on their line (a status chip). */
  badges?: ReactNode;
  /** After the handle, on its line (「3日前」, 「ともだち」), or in its place with `hideHandle`. */
  detail?: ReactNode;
  /** A line of its own under the handle (text, or a line of its own make). */
  note?: ReactNode;
  /** Leaves the handle out (a channel's subscriber count says enough). */
  hideHandle?: boolean;
  size?: AvatarProps["size"];
  outlined?: boolean;
  online?: boolean;
  /** Face and name link to the page (default). `false` when something around the row is the target. */
  link?: boolean;
  /** Runs before the page opens from the face or the name: the dialog the row is in closes first. */
  onOpen?(): void;
  /** Makes the whole row one button (a choice in a picker): face and name are then no links. */
  onClick?(): void;
  disabled?: boolean;
  /** With `onClick`: the row is ticked or not (a choice among several in a picker). */
  checked?: boolean;
  /** Controls at the row's end (follow, remove), each a target of its own. */
  children?: ReactNode;
  /** What can be done to or with this person here, behind one ⋯ at the very end; none when empty. */
  menu?: MenuAction[];
  className?: string;
  /** Classes of the name line. */
  nameClassName?: string;
  "data-testid"?: string;
}

/**
 * A person or a channel in a list: face, name with its marks, handle, a detail and a note, then
 * the row's controls. Face and name open the page; with `onClick` the whole row is the one button.
 */
export function UserRow({
  leading,
  nickname,
  you,
  personRole,
  badges,
  detail,
  note,
  hideHandle,
  size = "md",
  outlined,
  online,
  link: linkWanted = true,
  onOpen,
  onClick,
  disabled,
  checked,
  children,
  menu,
  className,
  nameClassName,
  "data-testid": testId,
  ...who
}: UserRowProps) {
  const { t } = useTranslation("common");
  const nameOf = useNameOf();
  const identity = useIdentity(who);
  const link = linkWanted && !onClick;
  const name = (
    <UserName
      {...who}
      nickname={nickname}
      link={link}
      onOpen={onOpen}
      className={cn("font-black", nameClassName)}
    />
  );
  const called = nickname || nameOf(who);
  const own = nickname ? nameOf(who) : undefined;
  const suffix =
    own && detail ? (
      <>
        {own} · {detail}
      </>
    ) : (
      own || detail
    );
  const [asked, setAsked] = useState(false);
  const menuLabel = t("people.menu", { name: called });
  const body = (
    <>
      {leading}
      <UserFace
        {...who}
        link={link}
        onOpen={onOpen}
        besideName
        size={size}
        outlined={outlined}
        online={online}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        {badges || you || personRole ? (
          // One's own mark goes under a name it has no room beside, so that the name is not cut for it.
          <span className={cn("flex min-w-0 items-center gap-x-1.5", you && "flex-wrap")}>
            {name}
            {you && (
              <span className="shrink-0 text-xs font-bold text-ink-faint">{t("people.you")}</span>
            )}
            <RoleChip personRole={personRole} />
            {badges}
          </span>
        ) : (
          name
        )}
        {hideHandle || identity?.persona ? (
          detail && <span className="min-w-0 truncate text-sm text-ink-soft">{detail}</span>
        ) : (
          <UserHandle {...who} suffix={suffix} className="text-sm text-ink-soft" />
        )}
        {typeof note === "string"
          ? note && <span className="line-clamp-2 text-xs text-ink-soft">{note}</span>
          : note}
      </span>
      {children}
      {menu && menu.length > 0 && (
        <Suspense fallback={<MoreButton aria-label={menuLabel} onClick={() => setAsked(true)} />}>
          <RowMenu name={called} label={menuLabel} actions={menu} asked={asked} />
        </Suspense>
      )}
    </>
  );
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={checked}
      data-testid={testId}
      className={cn(
        "flex min-h-11 w-full min-w-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-start transition-colors hover:bg-surface-2 disabled:opacity-60",
        className,
      )}
    >
      {body}
    </button>
  ) : (
    <div data-testid={testId} className={cn("flex min-w-0 items-center gap-3", className)}>
      {body}
    </div>
  );
}

/**
 * Who wrote something, at its head: face, then name with its marks and the handle on one line, then
 * `meta` (a time, an audience mark) and below them `children` (the content). The face and the name
 * are links of their own; the rest of the card is free for the card's own target.
 */
export function UserByline({
  size = "sm",
  nameClassName,
  above,
  meta,
  showHandle = true,
  link = true,
  children,
  className,
  ...who
}: IdentityProps & {
  size?: AvatarProps["size"];
  nameClassName?: string;
  /** A line over the name (「固定」, 「返信先」). */
  above?: ReactNode;
  meta?: ReactNode;
  showHandle?: boolean;
  link?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 gap-3", className)}>
      <UserFace {...who} link={link} besideName size={size} className="self-start" />
      <div className="min-w-0 flex-1">
        {above}
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
          <UserName {...who} link={link} className={cn("font-black", nameClassName)} />
          {showHandle && <UserHandle {...who} className="text-ink-faint" />}
          {meta}
        </div>
        {children}
      </div>
    </div>
  );
}
