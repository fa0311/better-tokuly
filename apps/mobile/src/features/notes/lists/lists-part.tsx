import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { LoadMore } from "#/components/load-more";
import { NotRead } from "#/components/page";
import { Nothing, NothingStrip } from "#/features/create/nothing";
import type { GroupPartProps } from "#/features/friends/circles-part";
import { useFollowedLists, useLists, useListsContainingMe } from "./data";
import { ListCard } from "./list-card";
import { ListEditor } from "./list-editor";

const NS = { namespace: "notelists" };

/** The note lists of the page of groups: the viewer's, those they follow, and the public ones they are on. */
export function NoteListsPart({ creating, onCreating: setCreating }: GroupPartProps) {
  const { t } = useTranslation("notelists");
  return (
    <>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("lists.lead")}</Text>
      <Text className={TITLE}>{t("lists.tabs.mine")}</Text>
      <MyLists onCreate={() => setCreating(true)} />
      <Text className={TITLE}>{t("lists.tabs.followed")}</Text>
      <PagedLists query={useFollowedLists()} none="noteListsFollowed" />
      <Text className={TITLE}>{t("lists.tabs.containing")}</Text>
      <PagedLists query={useListsContainingMe()} none="noteListsWithMe" />
      {creating && (
        <ListEditor
          onClose={() => setCreating(false)}
          onSaved={(list) => router.push(`/notes/lists/${list.id}`)}
        />
      )}
    </>
  );
}

const TITLE = "px-1 pt-2 text-xs font-black text-ink-soft";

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
  none,
}: {
  query: ReturnType<typeof useFollowedLists> | ReturnType<typeof useListsContainingMe>;
  /** What is said where there is none: a line, since the page goes on under it. */
  none: "noteListsFollowed" | "noteListsWithMe";
}) {
  if (!query.data) return <NotRead query={query} {...NS} />;
  const lists = query.data.pages.flatMap((page) => page.lists);
  if (lists.length === 0)
    return (
      <View className="rounded-card bg-surface p-3.5">
        <NothingStrip of={none} />
      </View>
    );
  return (
    <>
      {lists.map((list) => (
        <ListCard key={list.id} list={list} showOwner />
      ))}
      <LoadMore button query={query} />
    </>
  );
}
