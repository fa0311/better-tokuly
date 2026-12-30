import { type LinkProps, useNavigate } from "@tanstack/react-router";
import { SETTINGS_GROUPS, type SettingsGroup, type SettingsGroupId } from "@tokuly/core/navigation";
import { SIGN_OUT } from "@tokuly/core/settings";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { ChevronRight, LogOut } from "lucide-react";
import { type ReactNode, useState } from "react";
import { UserHandle, UserLink, UserName } from "#/components/identity";
import { NavIcon } from "#/components/nav-icon";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Row } from "#/components/ui/row";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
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
    // Drawn by hand: one's own card, with the way to the profile said in it.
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
    <Row
      leading={
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink",
            tint,
          )}
        >
          {icon}
        </span>
      }
      title={title}
      twoLines
      note={attention ? <span className="font-bold text-danger">{hint}</span> : hint}
      trailing={
        attention && <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-pink" />
      }
      link={{ to: to as LinkProps["to"] }}
      selected={active}
      leads
    />
  );
}

/** Asks which sign-out is meant, as the app does, and then goes to the landing page. */
export function SignOutButton({ className }: { className?: string }) {
  const { t } = useTranslation("settings");
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const { here, everywhere } = SIGN_OUT.choices;
  const signOut = async (choice: typeof here | typeof everywhere) => {
    setBusy(true);
    const ended = await signOutOfApp(choice.everywhere);
    // Here it is done either way; elsewhere it is not yet.
    if (choice.everywhere && !ended) say(SETTINGS_ANSWERS, "data.signOut.everywherePending");
    await navigate({ to: "/" });
  };
  return (
    <>
      <Button
        variant="ghost"
        block
        className={cn("text-ink-soft", className)}
        icon={<LogOut className="size-4" />}
        onClick={() => setAsking(true)}
      >
        {t("home.signOut")}
      </Button>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t("home.signOut")}
        description={t(SIGN_OUT.ask)}
        confirmLabel={t(here.label)}
        instead={{ label: t(everywhere.label), onClick: () => void signOut(everywhere) }}
        danger
        loading={busy}
        onConfirm={() => void signOut(here)}
      />
    </>
  );
}
