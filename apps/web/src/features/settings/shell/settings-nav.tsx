import { Link, useNavigate } from "@tanstack/react-router";
import { SETTINGS_GROUPS, type SettingsGroup, type SettingsGroupId } from "@tokuly/core/navigation";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { ChevronRight, LogOut } from "lucide-react";
import { type ReactNode, useState } from "react";
import { UserHandle, UserLink, UserName } from "#/components/identity";
import { NavIcon } from "#/components/nav-icon";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useViewer } from "#/lib/viewer";
import {
  groupPath,
  rowsOf,
  SETTINGS_NAMESPACES,
  type SettingsRow,
  useGroupAttention,
} from "#/seams/settings";
import { signOut as signOutOfApp, useMe } from "#/stores/session";

/** Who is signed in, leading to their public profile (to check how an edit looks). */
export function IdentityCard() {
  const { t } = useTranslation("settings");
  const me = useMe();
  if (!me?.user) return null;
  return (
    <UserLink
      user={me.user}
      className="pressable sticker flex items-center gap-3 rounded-card bg-surface p-3"
    >
      <Avatar user={me.user} size="lg" outlined />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">
          <UserName user={me.user} link={false} />
        </span>
        <UserHandle user={me.user} className="block text-sm font-bold text-ink-soft" />
        <span className="mt-0.5 block text-xs font-bold text-brand">{t("home.viewProfile")}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-ink-faint" />
    </UserLink>
  );
}

/**
 * The groups of the settings: the first screen. `activeGroup` marks the group
 * that is open next to the list on wide screens, whose rows are listed under
 * it (`activeRow` the one open).
 */
export function SettingsNav({
  activeGroup,
  activeRow,
}: {
  activeGroup?: SettingsGroupId;
  activeRow?: string;
}) {
  const { t } = useTranslation("settings");
  const viewer = useViewer();
  return (
    <nav aria-label={t("title")}>
      <ul className="flex flex-col gap-1">
        {SETTINGS_GROUPS.map((group) => {
          const open = group.id === activeGroup;
          const rows = rowsOf(group.id, viewer);
          return (
            <li key={group.id}>
              <GroupLink
                group={group}
                active={open && (rows.length === 1 || activeRow === undefined)}
              />
              {open && rows.length > 1 && (
                <ul className="mt-1 ml-6 flex flex-col gap-1 border-l-2 border-line pl-2">
                  {rows.map((row) => (
                    <SettingsRowItem key={row.id} section={row} active={row.id === activeRow} />
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** One group; what waits in one of its pages is said here too, so nobody has to open it to know. */
function GroupLink({ group, active }: { group: SettingsGroup; active: boolean }) {
  const { t } = useTranslation("common");
  const note = useGroupAttention(group.id);
  return (
    <RowLink
      to={groupPath(group.id)}
      active={active}
      icon={<NavIcon name={group.icon} className="size-5" />}
      tint={`${TINT_CLASS[group.tint]} text-[#17122b]`}
      title={t(group.label)}
      hint={note ?? t(group.hint)}
      attention={Boolean(note)}
    />
  );
}

/** The rows of one group, as its page lists them. */
export function SettingsRows({ group }: { group: SettingsGroupId }) {
  const viewer = useViewer();
  return (
    <ul className="flex flex-col gap-1">
      {rowsOf(group, viewer).map((row) => (
        <SettingsRowItem key={row.id} section={row} active={false} />
      ))}
    </ul>
  );
}

const noAttention = () => undefined;

function SettingsRowItem({ section, active }: { section: SettingsRow; active: boolean }) {
  // Sections that want the person's attention say why, with a dot.
  const note = (section.useAttention ?? noAttention)();
  const { t: name } = useTranslation(SETTINGS_NAMESPACES, { useSuspense: false });
  return (
    <li>
      <RowLink
        to={String(section.to)}
        active={active}
        icon={<NavIcon name={section.icon} className="size-5" />}
        tint={`${TINT_CLASS[section.tint]} text-[#17122b]`}
        title={name(section.label)}
        hint={note ?? name(section.hint)}
        attention={Boolean(note)}
      />
    </li>
  );
}

function RowLink({
  to,
  active,
  icon,
  tint,
  title,
  hint,
  attention = false,
}: {
  to: string;
  active: boolean;
  icon: ReactNode;
  tint: string;
  title: string;
  hint: string;
  attention?: boolean;
}) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors",
        active ? "bg-brand-soft" : "hover:bg-surface-2",
      )}
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink",
          tint,
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">{title}</span>
        <span
          className={cn(
            "block truncate text-sm",
            attention ? "font-bold text-danger" : "text-ink-soft",
          )}
        >
          {hint}
        </span>
      </span>
      {attention && <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-pink" />}
      <ChevronRight className="size-5 shrink-0 text-ink-faint" />
    </Link>
  );
}

/** Signs this browser out and returns to the landing page. */
export function SignOutButton({ className }: { className?: string }) {
  const { t } = useTranslation("settings");
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const signOut = async () => {
    setBusy(true);
    await signOutOfApp();
    await navigate({ to: "/" });
  };
  return (
    <Button
      variant="ghost"
      block
      className={cn("text-ink-soft", className)}
      icon={<LogOut className="size-4" />}
      loading={busy}
      onClick={signOut}
    >
      {t("home.signOut")}
    </Button>
  );
}
