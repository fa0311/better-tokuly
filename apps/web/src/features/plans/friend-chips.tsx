import type { common } from "@tokuly/api";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { FriendPicker } from "#/components/friend-picker";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { useTranslation } from "#/lib/use-translation";

/**
 * The people chosen in a form: their faces as removable chips and a button
 * that opens the picker to change them.
 */
export function FriendChips({
  users,
  onChange,
  label,
  addLabel,
  pickerTitle,
  exclude,
}: {
  users: common.UserSummary[];
  onChange(users: common.UserSummary[]): void;
  label?: string;
  addLabel: string;
  pickerTitle: string;
  exclude?: string[];
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const [picking, setPicking] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      {label && <p className="px-1 text-sm font-bold text-ink-soft">{label}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {users.map((user) => (
          <span
            key={user.id}
            className="inline-flex h-10 max-w-full items-center gap-2 rounded-full border-2 border-line bg-surface pr-1 pl-1.5"
          >
            <Avatar user={user} size="xs" />
            <span className="truncate text-sm font-bold">
              <UserName user={user} link={false} />
            </span>
            <button
              type="button"
              aria-label={t("picker.remove", { name: nameOf({ user }) })}
              onClick={() => onChange(users.filter((other) => other.id !== user.id))}
              className="grid size-7 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-2 hover:text-ink"
            >
              <X className="size-4" />
            </button>
          </span>
        ))}
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-dashed border-ink-faint px-4 text-sm font-bold text-ink-soft hover:border-ink hover:text-ink"
        >
          <Plus className="size-4" />
          {addLabel}
        </button>
      </div>
      <FriendPicker
        open={picking}
        onOpenChange={setPicking}
        title={pickerTitle}
        initial={users.map((user) => user.id)}
        exclude={exclude}
        onConfirm={(chosen) => {
          onChange(chosen);
          setPicking(false);
        }}
      />
    </div>
  );
}
