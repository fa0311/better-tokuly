import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { emojiKeys } from "@tokuly/core/emoji";
import { UserHandle, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { useTranslation } from "#/lib/use-translation";
import { emojiAdminClient, emojiClient } from "../api";
import { syncCatalog } from "../catalog";

/** After a moderator changed something: every staff list is read again and this browser's catalogue follows. */
export function useAdminRefresh(): () => Promise<void> {
  const queryClient = useQueryClient();
  return async () => {
    void syncCatalog();
    await queryClient.invalidateQueries({ queryKey: emojiKeys.all });
  };
}

export const categoriesKey = ["emoji", "admin", "categories"] as const;

/** Every category in display order, also the empty ones (the catalogue's own list serves the pickers). */
export function useCategories() {
  return useQuery({ queryKey: categoriesKey, queryFn: () => emojiClient().listCategories({}) });
}

export { emojiAdminClient };

export function UserLine({ user }: { user: common.UserSummary | undefined }) {
  const { t } = useTranslation("emoji");
  if (!user || user.deleted) return <span className="text-ink-faint">{t("detail.noAuthor")}</span>;
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle">
      <Avatar user={user} size="xs" />
      <UserName user={user} link={false} className="max-w-[60%] shrink-0 font-bold" />
      <UserHandle user={user} className="text-ink-faint" />
    </span>
  );
}
