import type { notes } from "@tokuly/api";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { useTheme } from "#/lib/theme";
import { useAddMember } from "./actions";
import { useUserSearch } from "./data";

/** The sheet for finding people by name and putting them on the list. */
export function AddMembers({ list, onClose }: { list: notes.NoteList; onClose(): void }) {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const [text, setText] = useState("");
  // The request follows the typing a moment later.
  const [query] = useDebounce(text.trim(), 300);
  const results = useUserSearch(query);
  const add = useAddMember();
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set());
  const rows = results.data ?? [];
  return (
    <Sheet visible onClose={onClose} testID="add-members">
      <View className="gap-3 px-2 pt-1">
        <View>
          <Text className="text-center text-base font-black text-ink">{t("add.title")}</Text>
          <Text className="text-center text-xs text-ink-soft">{t("add.lead")}</Text>
        </View>
        <TextField
          passing
          testID="add-members-search"
          label={t("add.search")}
          placeholder={t("add.search")}
          value={text}
          onChangeText={setText}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <ScrollView contentContainerClassName="gap-1 pb-2" keyboardShouldPersistTaps="handled">
          {query !== "" && notRead(results) && <NotRead query={results} compact />}
          {query !== "" && results.isSuccess && rows.length === 0 && (
            <EmptyState emoji="🔍" title={t("add.noResults")} />
          )}
          {rows.map(
            (result) =>
              result.user && (
                <UserRow
                  key={result.user.id}
                  testID={`add-member-${result.user.handle}`}
                  user={result.user}
                >
                  {added.has(result.user.id) ? (
                    <Text className="rounded-full bg-surface-2 px-3 py-1 text-xs font-bold text-ink-soft">
                      {t("add.added")}
                    </Text>
                  ) : (
                    <Button
                      testID={`add-member-${result.user.handle}-add`}
                      size="sm"
                      disabled={add.isPending}
                      icon={<Plus size={16} color={colors["on-brand"]} />}
                      onPress={() => {
                        const userId = result.user?.id ?? "";
                        add.mutate(
                          { listId: list.id, userId },
                          {
                            onSuccess: (done) => {
                              if (done) setAdded((current) => new Set(current).add(userId));
                            },
                          },
                        );
                      }}
                    >
                      {t("add.add")}
                    </Button>
                  )}
                </UserRow>
              ),
          )}
        </ScrollView>
      </View>
    </Sheet>
  );
}
