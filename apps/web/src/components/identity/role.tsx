import { type PersonRole, ROLE_TONE } from "@tokuly/core/identity";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

const TONES = {
  sun: "bg-sun text-[#17122b]",
  sky: "bg-sky text-[#17122b]",
  mint: "bg-mint text-[#17122b]",
  plain: "bg-surface-2 text-ink-soft",
};

/** What a person is in a room, beside their name; nothing for a plain member. `UserRow` draws it from `personRole`. */
export function RoleChip({ personRole: role }: { personRole: PersonRole | undefined }) {
  const { t } = useTranslation("common");
  if (!role || role === "member") return null;
  return (
    <span
      data-testid="role"
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[11px] font-black",
        TONES[ROLE_TONE[role]],
      )}
    >
      {t(`people.role.${role}`)}
    </span>
  );
}
