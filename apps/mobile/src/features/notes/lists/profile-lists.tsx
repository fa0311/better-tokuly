import type { common } from "@tokuly/api";
import { NO_PUBLIC_LISTS_EMOJI } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Check, Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Row } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useAddMembers } from "./actions";
import { useLists } from "./data";
import { ListCard } from "./list-card";
import { ListEditor } from "./list-editor";

/**
 * "リストに追加" from a profile's more sheet: puts the person on one or more of
 * the viewer's lists.
 */
export function AddToListSheet({
  user,
  open,
  onClose,
}: {
  user: common.UserSummary;
  open: boolean;
  onClose(): void;
}) {
  if (!open || user.deleted) return null;
  return <ListChoices user={user} onClose={onClose} />;
}

function ListChoices({ user, onClose }: { user: common.UserSummary; onClose(): void }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const lists = useLists();
  const add = useAddMembers();
  const [creating, setCreating] = useState(false);
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set());
  const name = nameOf({ user });
  const rows = lists.data ?? [];
  return (
    <Sheet visible onClose={onClose} testID="add-to-list">
      <View className="gap-2 px-2 pt-1">
        <View>
          <Heading level={3} centered>
            {t("profile.addTitle", { name })}
          </Heading>
          <Text className="text-center text-xs text-ink-soft">{t("profile.addLead")}</Text>
        </View>
        <ScrollView contentContainerClassName="gap-1 pb-2">
          {notRead(lists) ? (
            <NotRead query={lists} />
          ) : rows.length === 0 ? (
            <EmptyState
              emoji="📋"
              title={t("profile.noLists")}
              action={
                <Button
                  testID="profile-create-list"
                  icon={<Plus size={16} color={colors["on-brand"]} />}
                  onPress={() => setCreating(true)}
                >
                  {t("profile.createFirst")}
                </Button>
              }
            />
          ) : (
            rows.map((list) => (
              <Row
                key={list.id}
                testID={`add-to-${list.id}`}
                title={list.name}
                note={t("lists.members", { count: list.memberCount })}
              >
                {added.has(list.id) ? (
                  <View className="flex-row items-center gap-1 rounded-full bg-surface-2 px-3 py-1">
                    <Check size={14} color={colors["ink-soft"]} />
                    <Text className="text-xs font-bold text-ink-soft">{t("add.added")}</Text>
                  </View>
                ) : (
                  <Button
                    testID={`add-to-${list.id}-add`}
                    size="sm"
                    disabled={add.isPending}
                    accessibilityLabel={`${t("add.add")}: ${list.name}`}
                    icon={<Plus size={16} color={colors["on-brand"]} />}
                    onPress={() =>
                      add.mutate(
                        { listId: list.id, users: [user] },
                        {
                          onSuccess: (done) => {
                            if (!done) return;
                            setAdded((current) => new Set(current).add(list.id));
                            say(NOTES_ANSWERS, "notelists:toast.added", { name: nameOf({ user }) });
                          },
                        },
                      )
                    }
                  >
                    {t("add.add")}
                  </Button>
                )}
              </Row>
            ))
          )}
        </ScrollView>
      </View>
      {creating && <ListEditor onSaved={() => {}} onClose={() => setCreating(false)} />}
    </Sheet>
  );
}

/** A person's public lists: the profile's リスト tab. */
export function ProfileLists({ user }: { user: common.UserSummary }) {
  const { t } = useTranslation("notelists");
  const lists = useLists(user.id);
  const shown = (lists.data ?? []).filter((list) => list.public);
  if (notRead(lists)) return <NotRead query={lists} />;
  if (shown.length === 0)
    return <EmptyState emoji={NO_PUBLIC_LISTS_EMOJI} title={t("profile.noPublicLists")} />;
  return (
    <View testID="profile-lists" className="gap-2">
      {shown.map((list) => (
        <ListCard key={list.id} list={list} />
      ))}
    </View>
  );
}
