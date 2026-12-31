import { Autocomplete } from "@base-ui/react/autocomplete";
import { useQuery } from "@tanstack/react-query";
import type { admin } from "@tokuly/api";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useDebounce } from "use-debounce";
import { useHandleOf, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { NotRead } from "#/components/ui/not-read";
import { SearchFrame, searchInputClass } from "#/components/ui/search-field";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { isInputMethodKey } from "#/lib/input-method";
import { useTranslation } from "#/lib/use-translation";
import { userAdminClient } from "../api";

/** Accounts that may work on cases: admins hold the moderator role implicitly. */
const MODERATING_ROLES = ["moderator", "admin"] as const;

async function searchAccounts(query: string, staffOnly: boolean): Promise<admin.AdminUser[]> {
  if (!staffOnly) return (await userAdminClient().searchUsers({ query, page: { limit: 8 } })).users;
  // The API filters by one role at a time.
  const pages = await Promise.all(
    MODERATING_ROLES.map((role) =>
      userAdminClient().searchUsers({ query, role, page: { limit: 8 } }),
    ),
  );
  const seen = new Set<string>();
  return pages
    .flatMap((page) => page.users)
    .filter((account) => {
      const id = account.user?.id ?? "";
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
}

/**
 * Finds an account by name, handle, email or ID and hands it to `onPick`.
 * Used wherever the console asks "which user?": assignees, allow-lists,
 * filters, flag previews.
 */
export function UserPicker({
  label,
  placeholder,
  onPick,
  staffOnly = false,
  excludeIds,
  autoFocus = false,
  className,
}: {
  label: string;
  placeholder?: string;
  onPick(account: admin.AdminUser): void;
  /** Only moderators and admins (case assignees). */
  staffOnly?: boolean;
  /** Accounts already chosen, left out of the results. */
  excludeIds?: readonly string[];
  /** For one that a press brings up: it is what was asked for, open at once. */
  autoFocus?: boolean;
  className?: string;
}) {
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const { t } = useTranslation("admin");
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  // What Enter was pressed on before its accounts were there. It is searched at once, and its first
  // account is picked when it comes; typing on, Escape and leaving the field take it back.
  const [entered, setEntered] = useState<string>();
  const [typed] = useDebounce(text.trim(), 250);
  const query = entered ?? typed;
  const results = useQuery({
    queryKey: ["admin", "users", "picker", staffOnly, query],
    queryFn: () => searchAccounts(query, staffOnly),
    enabled: open,
  });
  const accounts = (results.data ?? []).filter(
    (account) => account.user && !excludeIds?.includes(account.user.id),
  );

  const pick = (account: admin.AdminUser) => {
    onPick(account);
    setText("");
    close();
  };
  const close = () => {
    setOpen(false);
    setEntered(undefined);
  };
  const pickEntered = useEffectEvent(() => {
    if (accounts[0]) pick(accounts[0]);
  });
  useEffect(() => {
    if (entered !== undefined && results.isSuccess) pickEntered();
  }, [entered, results.isSuccess]);
  // The line Enter picks: the first one as soon as there are results, or the one walked to.
  const highlighted = useRef<admin.AdminUser | undefined>(undefined);

  return (
    // A combobox (Base UI `Autocomplete`): the field keeps the focus while the arrow keys walk the
    // accounts. They come from the server already matched, so it filters nothing (`mode="none"`).
    <Autocomplete.Root
      items={accounts}
      mode="none"
      inline
      open={open}
      onOpenChange={(next) => !next && close()}
      value={text}
      onValueChange={(next, details) => {
        if (details.reason === "item-press") return;
        setText(next);
        setEntered(undefined);
        setOpen(true);
      }}
      itemToStringValue={(account: admin.AdminUser) => account.user?.handle ?? ""}
      // Plain `autoHighlight` marks a line only as a key is typed; the answer comes later, and the
      // list is empty until then.
      autoHighlight="always"
      onItemHighlighted={(account) => {
        highlighted.current = account;
      }}
    >
      <div className={cn("relative", className)}>
        <SearchFrame
          busy={results.isFetching && open}
          onClear={
            text !== "" &&
            (() => {
              setText("");
              setEntered(undefined);
            })
          }
        >
          <Autocomplete.Input
            ref={autoFocus ? focusOnOpen : undefined}
            aria-label={label}
            // An inline list is expanded to Base UI for as long as it is mounted, and leaves Escape
            // to us.
            aria-expanded={open && accounts.length > 0}
            onFocus={() => setOpen(true)}
            onBlur={close}
            onKeyDown={(event) => {
              if (event.key === "Escape" && open) {
                event.preventDefault();
                close();
                return;
              }
              if (event.key !== "Enter" || isInputMethodKey(event)) return;
              event.preventBaseUIHandler();
              event.preventDefault();
              if (!open) return;
              // Until the accounts of what is in the field are there, the list is of what was typed
              // before it.
              const asked = text.trim();
              if (asked !== query || !results.isSuccess) setEntered(asked || undefined);
              else if (highlighted.current) pick(highlighted.current);
            }}
            placeholder={placeholder ?? t("common.userSearchPlaceholder")}
            className={searchInputClass}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
          />
        </SearchFrame>
        {open && (
          <div className="sticker-sm absolute inset-x-0 top-full z-30 mt-1.5 max-h-72 overflow-y-auto rounded-2xl bg-surface p-1.5">
            {results.isLoadingError ? (
              // The field keeps the focus, or the list would close under the press.
              <div onMouseDown={(event) => event.preventDefault()}>
                <NotRead compact query={results} namespace="admin" />
              </div>
            ) : accounts.length === 0 ? (
              <p className="px-3 py-2.5 text-sm text-ink-faint">
                {results.isPending ? t("common.searching") : t("common.noUsers")}
              </p>
            ) : (
              <Autocomplete.List aria-label={label}>
                {accounts.map(
                  (account, index) =>
                    account.user && (
                      // Drawn by hand: an answer of the field's own list.
                      <Autocomplete.Item
                        key={account.user.id}
                        value={account}
                        index={index}
                        onClick={(event) => {
                          event.preventBaseUIHandler();
                          pick(account);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left outline-none data-[highlighted]:bg-surface-2"
                      >
                        <Avatar user={account.user} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold">
                            {nameOf({ user: account.user })}
                          </span>
                          <span className="block truncate text-xs text-ink-soft">
                            {handleOf({ user: account.user })}
                          </span>
                        </span>
                      </Autocomplete.Item>
                    ),
                )}
              </Autocomplete.List>
            )}
          </div>
        )}
      </div>
    </Autocomplete.Root>
  );
}
