import type { notes } from "@tokuly/api";
import { router } from "expo-router";
import {
  Globe,
  Lock,
  LogOut,
  MoreHorizontal,
  Pencil,
  Trash2,
  UserPlus,
  X,
} from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName, UserRow, useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { loadMore } from "#/components/load-more";
import { EmptyState, Gone, NotRead, notRead, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { useMe } from "#/features/session/store";
import { usePullRefresh } from "#/lib/pull-refresh";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { useList } from "../data";
import { RefreshInHeader } from "../refresh-button";
import { Timeline, type TimelineHandle } from "../timeline";
import { useDropList, useFollowList, useRemoveMember } from "./actions";
import { AddMembers } from "./add-members";
import { useListMembers } from "./data";
import { ListEditor } from "./list-editor";

type ListTab = "timeline" | "members";

/** `/notes/lists/<id>`: a list's timeline and members; its owner manages it, others follow or leave it. */
export function ListScreen({ listId }: { listId: string }) {
  const { t } = useTranslation("notelists");
  const myId = useMe()?.user?.id;
  const [tab, setTab] = useState<ListTab>("timeline");
  const timeline = useRef<TimelineHandle>(null);
  const query = useList(listId);
  const list = query.data;
  const onward = (
    <Button onPress={() => router.replace("/notes/lists")}>{t("lists.toList")}</Button>
  );
  if (notRead(query)) return <NotRead query={query} namespace="notelists" gone={onward} />;
  if (!list) return <Gone action={onward} />;
  const own = Boolean(myId && list.owner?.id === myId);
  const header = <ListHeader list={list} own={own} />;
  return (
    <View className="flex-1 bg-bg" testID="list-screen">
      {tab === "timeline" && <RefreshInHeader refresh={() => timeline.current?.refresh()} />}
      {/* Over both, as on the web: a press on one of them moves neither. */}
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="list-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: "timeline", label: t("list.tabs.timeline") },
            { value: "members", label: t("list.tabs.members") },
          ]}
        />
      </View>
      {tab === "timeline" ? (
        <Timeline
          ref={timeline}
          source={{ kind: "list", listId }}
          empty={
            <EmptyState
              emoji="📭"
              title={t("list.emptyTimeline")}
              body={t("list.emptyTimelineBody")}
            />
          }
          header={header}
        />
      ) : (
        <Members list={list} own={own} header={header} />
      )}
    </View>
  );
}

/** The list's card with its follow button and menu. */
function ListHeader({ list, own }: { list: notes.NoteList; own: boolean }) {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const follow = useFollowList(list);
  const Icon = list.public ? Globe : Lock;
  return (
    <View className="px-4 pt-1 pb-2">
      <View className="gap-3 rounded-card bg-surface p-4" style={sticker(colors, "md")}>
        <View className="flex-row items-center gap-3">
          <View className="size-12 items-center justify-center rounded-2xl border-2 border-ink bg-sky">
            <Icon size={22} color={INK_ON_BRIGHT} />
          </View>
          <View className="min-w-0 flex-1">
            <Text numberOfLines={1} className="text-lg font-black text-ink">
              {list.name}
            </Text>
            <Text
              testID="list-counts"
              numberOfLines={1}
              className="text-sm font-bold text-ink-soft"
            >
              {[
                list.public ? t("lists.public") : t("lists.private"),
                t("lists.members", { count: list.memberCount }),
                list.public ? t("lists.followers", { count: list.followerCount }) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
          {!own && list.public && (
            <Button
              testID="list-follow"
              size="sm"
              variant={list.following ? "secondary" : "lime"}
              loading={follow.isPending}
              onPress={() => follow.mutate()}
              labels={[t("list.following"), t("list.follow")]}
            >
              {list.following ? t("list.following") : t("list.follow")}
            </Button>
          )}
          <ListMenu list={list} own={own} />
        </View>
        {list.description ? <Text className="text-sm text-ink">{list.description}</Text> : null}
        {!own && list.owner && (
          <View testID="list-owner" className="flex-row items-center gap-2">
            <UserFace user={list.owner} size="xs" />
            <UserName user={list.owner} size="sm" className="font-bold text-ink-soft" />
          </View>
        )}
      </View>
    </View>
  );
}

/** The card's "…" menu: edit and delete for the owner, leave for a member. */
function ListMenu({ list, own }: { list: notes.NoteList; own: boolean }) {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const drop = useDropList(list, (what) => {
    if (what === "delete") router.replace("/notes/lists");
  });
  const askFirst = (what: "delete" | "leave") => {
    const key = what === "delete" ? "list.deleteConfirm" : "list.leaveConfirm";
    void confirm({
      title: t(`${key}.title`, { name: list.name }),
      description: t(`${key}.body`),
      confirmLabel: t(`${key}.confirm`),
      danger: true,
      send: () => drop.mutateAsync(what),
    });
  };
  const actions: SheetAction[] = own
    ? [
        {
          key: "edit",
          label: t("list.edit"),
          icon: <Pencil size={20} color={colors.ink} />,
          onPress: () => setEditing(true),
        },
        {
          key: "delete",
          label: t("list.delete"),
          icon: <Trash2 size={20} color={colors["word-danger"]} />,
          destructive: true,
          onPress: () => askFirst("delete"),
        },
      ]
    : list.isMember
      ? [
          {
            key: "leave",
            label: t("list.leave"),
            icon: <LogOut size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () => askFirst("leave"),
          },
        ]
      : [];
  if (actions.length === 0) return null;
  return (
    <>
      <IconButton
        testID="list-menu"
        label={t("common:profile.more")}
        icon={<MoreHorizontal size={20} color={colors.ink} />}
        onPress={() => setOpen(true)}
      />
      <ActionSheet
        visible={open}
        title={list.name}
        actions={actions}
        onClose={() => setOpen(false)}
      />
      {editing && <ListEditor list={list} onSaved={() => {}} onClose={() => setEditing(false)} />}
    </>
  );
}

function Members({
  list,
  own,
  header,
}: {
  list: notes.NoteList;
  own: boolean;
  header: React.ReactElement;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const [adding, setAdding] = useState(false);
  const members = useListMembers(list.id);
  const remove = useRemoveMember(list.id);
  const refresh = usePullRefresh(() => members.refetch());
  const rows = members.data?.pages.flatMap((page) => page.members) ?? [];
  return (
    <>
      <FlashList
        testID="list-members"
        data={rows}
        keyExtractor={(member) => member.id}
        ListHeaderComponent={
          <>
            {header}
            {own && (
              <View className="px-4 pb-2">
                <Button
                  testID="list-add-members"
                  variant="secondary"
                  icon={<UserPlus size={18} color={colors.ink} />}
                  onPress={() => setAdding(true)}
                >
                  {t("list.addMembers")}
                </Button>
              </View>
            )}
          </>
        }
        renderItem={({ item }) => (
          <UserRow testID={`list-member-${item.handle}`} user={item}>
            {own && (
              <IconButton
                testID={`list-member-${item.handle}-remove`}
                label={t("list.removeMember", { name: nameOf({ user: item }) })}
                icon={<X size={18} color={colors["ink-soft"]} />}
                onPress={() => remove.mutate(item.id)}
              />
            )}
          </UserRow>
        )}
        ListEmptyComponent={
          notRead(members) ? (
            <NotRead query={members} loading={<Spinner />} />
          ) : (
            <EmptyState
              emoji="🌱"
              title={t("list.noMembers")}
              body={own ? t("list.noMembersBody") : undefined}
            />
          )
        }
        onEndReached={() => loadMore(members)}
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
      />
      <AddMembers
        list={list}
        taken={rows.map(({ id }) => id)}
        visible={adding}
        onClose={() => setAdding(false)}
      />
    </>
  );
}
