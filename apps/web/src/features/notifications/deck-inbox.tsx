import { entriesOf } from "@tokuly/core/notifications";
import { CheckCheck } from "lucide-react";
import { useState } from "react";
import { HeaderButton } from "#/components/ui/page";
import { Scroller, useStickyHead } from "#/components/ui/scroller";
import { Tabs } from "#/components/ui/tabs";
import { useTranslation } from "#/lib/use-translation";
import { useInbox, useUnread } from "./api";
import { useInboxActions } from "./inbox-actions";
import { InboxEntries } from "./inbox-screen";

type ColumnTab = "all" | "unread";

/** The inbox in a deck column: everything or only the unread, newest first. */
export function InboxColumn() {
  const { t } = useTranslation("notifications");
  const [tab, setTab] = useState<ColumnTab>("all");
  const unread = useUnread();
  const inbox = useInbox({ category: "", unreadOnly: tab === "unread" });
  const actions = useInboxActions();
  const head = useStickyHead();
  const newest = entriesOf(inbox.data)[0]?.id;
  return (
    <Scroller>
      <div
        ref={head}
        className="glass sticky top-0 z-10 flex items-center gap-2 border-b-2 border-line px-2 py-2"
      >
        <Tabs<ColumnTab>
          className="min-w-0 flex-1"
          value={tab}
          onChange={setTab}
          items={[
            { value: "all", label: t("tabs.all") },
            { value: "unread", label: t("tabs.unread"), badge: unread.total },
          ]}
        />
        <HeaderButton
          label={t("actions.markAllRead")}
          className="-my-1 disabled:opacity-50 aria-disabled:opacity-50"
          disabled={unread.total === 0}
          sending={actions.readAll.isPending}
          onClick={() => actions.readAll.mutate({ category: "", upToId: newest })}
        >
          <CheckCheck className="size-5" />
        </HeaderButton>
      </div>
      <div className="p-2">
        <InboxEntries tab={tab} categoryLabel="" />
      </div>
    </Scroller>
  );
}
