import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import { can, canRead, communityKeys } from "@tokuly/core/community";
import { router, Stack } from "expo-router";
import {
  Ban,
  Hash,
  Inbox,
  type LucideIcon,
  ScrollText,
  Settings,
  ShieldCheck,
  ShieldQuestion,
  UserPlus,
} from "lucide-react-native";
import type { ComponentType, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState, Page, Row, Section } from "#/components/page";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { NS, useCommunity } from "../data";
import { CommunityMissing } from "../parts";
import { useCommunityTopic } from "../topic";
import { BansSection } from "./bans";
import { ChannelsSection } from "./channels";
import { InvitesSection } from "./invites";
import { LogSection } from "./log";
import { QueueSection } from "./queue";
import { RequestsSection } from "./requests";
import { SafetySection } from "./safety";
import { SettingsSection } from "./settings";

const P = community.Permission;

interface StaffPage {
  id: string;
  permission: community.Permission;
  icon: LucideIcon;
  Component: ComponentType<{ community: community.Community }>;
  /** What waits for the staff there. */
  count?(viewer: community.CommunityViewer): number;
}

/** The staff's pages, in the web's order. Each opens to whoever holds its permission. */
const PAGES: StaffPage[] = [
  {
    id: "requests",
    permission: P.MANAGE_MEMBERS,
    icon: Inbox,
    Component: RequestsSection,
    count: (viewer) => viewer.pendingRequestCount,
  },
  {
    id: "queue",
    permission: P.MODERATE_CONTENT,
    icon: ShieldQuestion,
    Component: QueueSection,
    count: (viewer) => viewer.reviewQueueCount,
  },
  { id: "invites", permission: P.CREATE_INVITE, icon: UserPlus, Component: InvitesSection },
  { id: "channels", permission: P.MANAGE_CHANNELS, icon: Hash, Component: ChannelsSection },
  { id: "settings", permission: P.MANAGE_COMMUNITY, icon: Settings, Component: SettingsSection },
  { id: "safety", permission: P.MANAGE_SAFETY, icon: ShieldCheck, Component: SafetySection },
  { id: "bans", permission: P.MANAGE_MEMBERS, icon: Ban, Component: BansSection },
  { id: "log", permission: P.VIEW_MODERATION_LOG, icon: ScrollText, Component: LogSection },
];

/** The community a staff page is about, followed while the page is open. */
function Managed({
  handle,
  children,
}: {
  handle: string;
  children(c: community.Community): ReactNode;
}) {
  const query = useCommunity(handle);
  const c = query.data;
  useCommunityTopic(c, canRead(c ?? undefined, useMe()?.roles));
  return c ? children(c) : <CommunityMissing query={query} />;
}

function Denied() {
  const { t } = useTranslation(NS);
  return (
    <Page testID="manage-denied">
      <EmptyState emoji="🔒" title={t("manage.denied")} body={t("manage.deniedBody")} />
    </Page>
  );
}

/** `/g/<handle>/manage`: what the viewer may run here. */
export function ManageScreen({ handle }: { handle: string }) {
  return <Managed handle={handle}>{(c) => <Menu community={c} />}</Managed>;
}

function Menu({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const pages = PAGES.filter((page) => can(c, page.permission));
  if (pages.length === 0) return <Denied />;
  return (
    <Page
      testID="community-manage-screen"
      refresh={() => queryClient.refetchQueries({ queryKey: communityKeys.community(c.handle) })}
    >
      <Section>
        {pages.map(({ id, icon: Icon, count }) => (
          <Row
            key={id}
            testID={`manage-${id}`}
            icon={<Icon size={20} color={colors.ink} />}
            label={t(`manage.${id}.title`)}
            hint={t(`manage.${id}.lead`)}
            badge={count && c.viewer ? count(c.viewer) : undefined}
            onPress={() => router.push(`/g/${c.handle}/manage/${id}` as never)}
          />
        ))}
      </Section>
    </Page>
  );
}

/** `/g/<handle>/manage/<section>`: one staff page, for whoever holds its permission. */
export function ManageSectionScreen({ handle, section }: { handle: string; section: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const page = PAGES.find((each) => each.id === section);
  return (
    <Managed handle={handle}>
      {(c) =>
        page && can(c, page.permission) ? (
          <>
            <Stack.Screen options={{ title: t(`manage.${page.id}.title`) }} />
            <Page
              testID={`manage-${page.id}-screen`}
              // The settings are a form: what is typed is not read over.
              refresh={
                page.id === "settings"
                  ? undefined
                  : () =>
                      queryClient.refetchQueries({
                        queryKey: communityKeys.of(c.id),
                        type: "active",
                      })
              }
            >
              <page.Component key={c.id} community={c} />
            </Page>
          </>
        ) : (
          <Denied />
        )
      }
    </Managed>
  );
}
