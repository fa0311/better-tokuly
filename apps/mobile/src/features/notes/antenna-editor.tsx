import { type common, notes } from "@tokuly/api";
import { ANTENNA_SOURCES, charCount } from "@tokuly/core/notes";
import {
  ANTENNA_FIELD_OF_REASON,
  ANTENNA_NAME_MAX,
  ANTENNA_USERS_MAX,
  type AntennaDraft,
  antennaDraft,
  antennaNameRule,
  antennaNeedsKeyword,
  EXCLUDE_WORDS_MAX,
  excludeWordsRule,
  KEYWORD_GROUPS_MAX,
  keywordGroupRule,
} from "@tokuly/core/notes/rules";
import { Plus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { nameOf, UserFace, UserName, UserRow } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { reasonText } from "#/lib/errors";
import { refusal, ruleProblem } from "#/lib/field-error";
import { useTheme } from "#/lib/theme";
import { useSaveAntenna } from "./antenna-actions";
import { useLists, useUserSearch } from "./lists/data";

const NS = "notelists";

/** The fields a refusal of the server can belong under. */
type RefusedField = (typeof ANTENNA_FIELD_OF_REASON)[keyof typeof ANTENNA_FIELD_OF_REASON];

/** What can be switched on, in the web's order. */
const SWITCHES = ["withReplies", "mediaOnly", "notify"] as const;

/**
 * Making an antenna (`antenna` absent) or changing one, with the web's form: its name, whose notes
 * it reads, the words it looks for and those it leaves out. A field says what is wrong with it once
 * it was changed, or once a save was tried.
 */
export function AntennaEditor({
  antenna,
  onSaved,
  onClose,
}: {
  antenna?: notes.Antenna;
  onSaved?(antenna: notes.Antenna): void;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [before] = useState(() => antennaDraft(antenna));
  const [draft, setDraft] = useState(before);
  const [tried, setTried] = useState(false);
  const [refused, setRefused] = useState<{ field: RefusedField; message: string }>();
  const save = useSaveAntenna(antenna, (saved) => {
    onClose();
    onSaved?.(saved);
  });
  const lists = useLists();

  const change = (patch: Partial<AntennaDraft>) => {
    setDraft((now) => ({ ...now, ...patch }));
    setRefused((now) => (now && now.field in patch ? undefined : now));
  };
  const setGroup = (index: number, words: string) =>
    change({ groups: draft.groups.map((group, at) => (at === index ? words : group)) });

  const { LIST, USERS } = notes.AntennaSource;
  const usersReason =
    draft.source === USERS &&
    (draft.users.length === 0 || draft.users.length > ANTENNA_USERS_MAX) &&
    reasonText("INVALID_USERS", { namespace: NS });
  const problems = {
    name: ruleProblem(antennaNameRule, draft.name, NS),
    listId: draft.source === LIST && !draft.listId ? t("antennaEditor.needList") : undefined,
    users: usersReason || undefined,
    needKeyword: antennaNeedsKeyword(draft) ? t("antennaEditor.needKeyword") : undefined,
    groups: draft.groups.map((group) => ruleProblem(keywordGroupRule, group, NS)),
    exclude: ruleProblem(excludeWordsRule, draft.exclude, NS),
  };
  const wrong = Object.values(problems).flat().some(Boolean);
  const said = (field: RefusedField) =>
    (tried || draft[field] !== before[field] ? problems[field] : undefined) ??
    (refused?.field === field ? refused.message : undefined);

  const submit = () => {
    setTried(true);
    if (wrong) return;
    save.mutate(draft, {
      onError: (error) => {
        const { field, message } = refusal<RefusedField>(error, ANTENNA_FIELD_OF_REASON, NS);
        if (field) setRefused({ field, message });
        else toast.error(message);
      },
    });
  };

  return (
    <Sheet visible onClose={onClose} dismissible={!save.isPending} testID="antenna-editor">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {antenna ? t("antennaEditor.editTitle") : t("antennaEditor.createTitle")}
        </Text>
        <TextField
          testID="antenna-name"
          label={t("antennaEditor.name")}
          placeholder={t("antennaEditor.namePlaceholder")}
          value={draft.name}
          onChangeText={(name) => change({ name })}
          hint={`${charCount(draft.name.trim())}/${ANTENNA_NAME_MAX}`}
          error={said("name")}
        />
        <Field label={t("antennaEditor.source")}>
          <ChoiceChips
            testID="antenna-source"
            label={t("antennaEditor.source")}
            value={draft.source}
            onChange={(source) => change({ source })}
            options={ANTENNA_SOURCES.map(({ value, key }) => ({
              value,
              label: t(`antennas.source.${key}`),
            }))}
          />
        </Field>
        {draft.source === LIST && (
          <Field label={t("antennaEditor.chooseList")} error={said("listId")}>
            {notRead(lists) ? (
              <NotRead query={lists} compact namespace={NS} />
            ) : lists.data?.length ? (
              <ChoiceChips
                testID="antenna-list"
                label={t("antennaEditor.chooseList")}
                value={draft.listId}
                onChange={(listId) => change({ listId })}
                options={lists.data.map((list) => ({ value: list.id, label: list.name }))}
              />
            ) : (
              <Text className="px-1 text-sm text-ink-soft">{t("profile.noLists")}</Text>
            )}
          </Field>
        )}
        {draft.source === USERS && (
          <UsersPicker
            users={draft.users}
            onChange={(users) => change({ users })}
            error={said("users")}
          />
        )}
        <Field
          label={t("antennaEditor.keywords")}
          hint={t("antennaEditor.keywordsHint")}
          error={tried ? problems.needKeyword : undefined}
        >
          <View className="gap-3">
            {draft.groups.map((group, index) => (
              <View key={index} className="flex-row items-start gap-2">
                <View className="flex-1">
                  <TextField
                    testID={`antenna-group-${index}`}
                    label={t("antennaEditor.group", { index: index + 1 })}
                    placeholder={t("antennaEditor.groupPlaceholder")}
                    value={group}
                    onChangeText={(words) => setGroup(index, words)}
                    autoCapitalize="none"
                    error={problems.groups[index]}
                  />
                </View>
                {draft.groups.length > 1 && (
                  <View className="mt-7">
                    <IconButton
                      testID={`antenna-group-${index}-remove`}
                      label={t("antennaEditor.removeGroup", { index: index + 1 })}
                      icon={<X size={18} color={colors["ink-soft"]} />}
                      onPress={() =>
                        change({ groups: draft.groups.filter((_, at) => at !== index) })
                      }
                    />
                  </View>
                )}
              </View>
            ))}
            {draft.groups.length < KEYWORD_GROUPS_MAX && (
              <Button
                testID="antenna-group-add"
                variant="secondary"
                size="sm"
                icon={<Plus size={16} color={colors.ink} />}
                onPress={() => change({ groups: [...draft.groups, ""] })}
              >
                {t("antennaEditor.addGroup")}
              </Button>
            )}
          </View>
        </Field>
        <TextField
          testID="antenna-exclude"
          label={t("antennaEditor.exclude")}
          placeholder={t("antennaEditor.excludePlaceholder")}
          value={draft.exclude}
          onChangeText={(exclude) => change({ exclude })}
          autoCapitalize="none"
          hint={t("antennaEditor.excludeHint", { max: EXCLUDE_WORDS_MAX })}
          error={problems.exclude}
        />
        <View className="overflow-hidden rounded-card bg-surface-2">
          {SWITCHES.map((name) => (
            <SwitchRow
              key={name}
              testID={`antenna-${name}`}
              label={t(`antennaEditor.${name}`)}
              value={draft[name]}
              onChange={(on) => change({ [name]: on })}
            />
          ))}
        </View>
        <Button testID="antenna-save" block loading={save.isPending} onPress={submit}>
          {antenna ? t("antennaEditor.save") : t("antennaEditor.create")}
        </Button>
      </ScrollView>
    </Sheet>
  );
}

/** How many of the people found are offered, as on the web. */
const FOUND_MAX = 5;

/** The accounts of an antenna of accounts: the chosen ones, and a search to add more. */
function UsersPicker({
  users,
  onChange,
  error,
}: {
  users: common.UserSummary[];
  onChange(users: common.UserSummary[]): void;
  error?: string;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const [query] = useDebounce(text.trim(), 300);
  const results = useUserSearch(query);
  const chosen = new Set(users.map((user) => user.id));
  const found = (results.data ?? [])
    .flatMap(({ user }) => (user && !chosen.has(user.id) ? [user] : []))
    .slice(0, FOUND_MAX);
  return (
    <View className="gap-2">
      <Field
        label={t("antennaEditor.users")}
        hint={t("antennaEditor.usersHint", { count: users.length, max: ANTENNA_USERS_MAX })}
        error={error}
      >
        <View className="flex-row flex-wrap gap-1.5">
          {users.map((user) => (
            <View
              key={user.id}
              testID={`antenna-user-${user.handle}`}
              className="h-11 max-w-full flex-row items-center gap-1.5 rounded-full bg-surface-2 pl-2"
            >
              <UserFace user={user} size="xs" link={false} />
              <View className="shrink">
                <UserName user={user} link={false} size="sm" />
              </View>
              <IconButton
                look="bar"
                label={t("list.removeMember", { name: nameOf({ user }) })}
                icon={<X size={16} color={colors["ink-soft"]} />}
                onPress={() => onChange(users.filter((item) => item.id !== user.id))}
              />
            </View>
          ))}
        </View>
      </Field>
      <TextField
        passing
        testID="antenna-users-search"
        label={t("add.search")}
        placeholder={t("add.search")}
        value={text}
        onChangeText={setText}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {/* While someone is searched for, the results have the room of all of them: the fields below stay. */}
      {text.trim() !== "" && (
        <View className="h-[300px]">
          {query !== "" && notRead(results) ? (
            <NotRead query={results} compact namespace={NS} />
          ) : found.length > 0 ? (
            found.map((user) => (
              <UserRow key={user.id} user={user} size="sm">
                <Button
                  testID={`antenna-user-add-${user.handle}`}
                  size="sm"
                  disabled={users.length >= ANTENNA_USERS_MAX}
                  onPress={() => {
                    onChange([...users, user]);
                    setText("");
                  }}
                >
                  {t("add.add")}
                </Button>
              </UserRow>
            ))
          ) : (
            <Text className="py-6 text-center text-sm text-ink-soft">{t("add.noResults")}</Text>
          )}
        </View>
      )}
    </View>
  );
}
