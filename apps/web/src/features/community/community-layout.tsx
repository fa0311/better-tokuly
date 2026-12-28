import { Outlet } from "@tanstack/react-router";
import { canRead } from "@tokuly/core/community";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { useCreateSubject } from "#/features/create/store";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { NS, useCommunity } from "./api";
import { CommunityContext } from "./context";
import { FrontDoor } from "./front-door";
import { useCommunityTopic } from "./topic";

/**
 * Frame of every page of one community: loads it, keeps it and its boards
 * live, and decides what the visitor gets — the pages (`<Outlet>`), or the
 * front door when the community is only for members.
 */
export function CommunityLayout({ handle }: { handle: string }) {
  const { t } = useTranslation(NS);
  const query = useCommunity(handle);
  const community = query.data;
  const roles = useMe()?.roles;
  const readable = canRead(community ?? undefined, roles);
  useCreateSubject(() => (readable ? { community: community?.handle } : {}));

  useCommunityTopic(community);

  if (notRead(query) || !community)
    return (
      <Page title={t("title")} back="/communities">
        <NotRead query={query} namespace={NS} />
      </Page>
    );
  return (
    <CommunityContext.Provider value={community}>
      {readable ? <Outlet /> : <FrontDoor />}
    </CommunityContext.Provider>
  );
}
