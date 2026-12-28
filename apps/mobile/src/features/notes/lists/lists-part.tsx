import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { LoadMore } from "#/components/load-more";
import { NotRead } from "#/components/page";
import { TabSwipe, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import type { GroupPartProps } from "#/features/friends/circles-part";
import { useFollowedLists, useLists, useListsContainingMe } from "./data";
import { ListCard } from "./list-card";
import { ListEditor } from "./list-editor";

type ListsTab = "mine" | "followed" | "containing";

const NS = { namespace: "notelists" };

/** The note lists of the page of groups: the viewer's, those they follow, and the public ones they are on. */
export function NoteListsPart({ creating, onCreating: setCreating }: GroupPartProps) {
  const { t } = useTranslation("notelists");
  const [tab, setTab] = useState<ListsTab>("mine");
  return (
    <>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("lists.lead")}</Text>
      <Tabs
        testID="lists-tab"
        value={tab}
        onChange={setTab}
        items={[
          { value: "mine", label: t("lists.tabs.mine") },
          { value: "followed", label: t("lists.tabs.followed") },
          { value: "containing", label: t("lists.tabs.containing") },
        ]}
      />
      <TabSwipe values={["mine", "followed", "containing"] as const} value={tab} onChange={setTab}>
        {tab === "mine" && <MyLists onCreate={() => setCreating(true)} />}
        {tab === "followed" && <FollowedLists />}
        {tab === "containing" && <ListsWithMe />}
      </TabSwipe>
      {creating && (
        <ListEditor
          onClose={() => setCreating(false)}
          onSaved={(list) => router.push(`/notes/lists/${list.id}`)}
        />
      )}
    </>
  );
}

function MyLists({ onCreate }: { onCreate(): void }) {
  const lists = useLists();
  if (!lists.data) return <NotRead query={lists} {...NS} />;
  if (lists.data.length === 0) return <Nothing of="noteLists" runs={{ noteList: onCreate }} />;
  return (
    <>
      {lists.data.map((list) => (
        <ListCard key={list.id} list={list} />
      ))}
    </>
  );
}

/** Lists of other people, a page at a time, each with whose it is. */
function PagedLists({
  query,
  empty,
}: {
  query: ReturnType<typeof useFollowedLists> | ReturnType<typeof useListsContainingMe>;
  empty: ReactNode;
}) {
  if (!query.data) return <NotRead query={query} {...NS} />;
  const lists = query.data.pages.flatMap((page) => page.lists);
  if (lists.length === 0) return empty;
  return (
    <>
      {lists.map((list) => (
        <ListCard key={list.id} list={list} showOwner />
      ))}
      <LoadMore button query={query} />
    </>
  );
}

function FollowedLists() {
  return <PagedLists query={useFollowedLists()} empty={<Nothing of="noteListsFollowed" />} />;
}

function ListsWithMe() {
  return <PagedLists query={useListsContainingMe()} empty={<Nothing of="noteListsWithMe" />} />;
}
