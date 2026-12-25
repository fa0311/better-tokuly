import { useStore } from "@tanstack/react-form";
import { type common, notes } from "@tokuly/api";
import { ANTENNA_SOURCES, charCount } from "@tokuly/core/notes";
import {
  ANTENNA_FIELD_OF_REASON,
  ANTENNA_NAME_MAX,
  ANTENNA_USERS_MAX,
  antennaDraft,
  antennaNameRule,
  antennaNeedsKeyword,
  antennaUsersRule,
  EXCLUDE_WORDS_MAX,
  excludeWordsRule,
  KEYWORD_GROUP_FIELDS,
  KEYWORD_GROUPS_MAX,
  keywordGroupRule,
} from "@tokuly/core/notes/rules";
import { Plus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import {
  FormField,
  reasonOf,
  SentFields,
  showRefusal,
  useAppForm,
  useFieldContext,
  useSubmitting,
} from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName, UserRow, useNameOf } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FieldRow, TextField } from "#/components/text-field";
import { useTheme } from "#/lib/theme";
import { useSaveAntenna } from "./antenna-actions";
import { useLists, useUserSearch } from "./lists/data";

const NS = "notelists";

/** What can be switched on, in the web's order. */
const SWITCHES = ["withReplies", "mediaOnly", "notify"] as const;

/**
 * Making an antenna (`antenna` absent) or changing one, with the web's form: its name, whose notes
 * it reads, the words it looks for and those it leaves out.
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
  const save = useSaveAntenna(antenna, (saved) => {
    onClose();
    onSaved?.(saved);
  });
  const lists = useLists();
  const form = useAppForm({
    defaultValues: antennaDraft(antenna),
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, ANTENNA_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const [length, source] = useStore(form.store, ({ values }) => [
    charCount(values.name.trim()),
    values.source,
  ]);
  const { LIST, USERS } = notes.AntennaSource;

  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="antenna-editor">
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {antenna ? t("antennaEditor.editTitle") : t("antennaEditor.createTitle")}
        </Text>
        <SentFields sending={submitting}>
          <form.AppField name="name" validators={{ onChange: antennaNameRule }}>
            {(field) => (
              <field.TextField
                live
                namespace={NS}
                testID="antenna-name"
                label={t("antennaEditor.name")}
                placeholder={t("antennaEditor.namePlaceholder")}
                hint={`${length}/${ANTENNA_NAME_MAX}`}
              />
            )}
          </form.AppField>
          <form.AppField name="source">
            {(field) => (
              <field.Field label={t("antennaEditor.source")}>
                {(value: notes.AntennaSource, change) => (
                  <ChoiceChips
                    testID="antenna-source"
                    label={t("antennaEditor.source")}
                    value={value}
                    onChange={change}
                    options={ANTENNA_SOURCES.map(({ value, key }) => ({
                      value,
                      label: t(`antennas.source.${key}`),
                    }))}
                  />
                )}
              </field.Field>
            )}
          </form.AppField>
          {source === LIST && (
            <form.AppField
              name="listId"
              validators={{
                onChange: ({ value }) => (value ? undefined : t("antennaEditor.needList")),
              }}
            >
              {(field) => (
                <field.Field namespace={NS} label={t("antennaEditor.chooseList")}>
                  {(listId: string, change) =>
                    notRead(lists) ? (
                      <NotRead query={lists} compact namespace={NS} />
                    ) : lists.data?.length ? (
                      <ChoiceChips
                        testID="antenna-list"
                        label={t("antennaEditor.chooseList")}
                        value={listId}
                        onChange={change}
                        options={lists.data.map((list) => ({ value: list.id, label: list.name }))}
                      />
                    ) : (
                      <Text className="px-1 text-sm text-ink-soft">{t("profile.noLists")}</Text>
                    )
                  }
                </field.Field>
              )}
            </form.AppField>
          )}
          {source === USERS && (
            <form.AppField
              name="users"
              validators={{ onChange: ({ value }) => reasonOf(antennaUsersRule, value) }}
            >
              {() => <UsersPicker />}
            </form.AppField>
          )}
          <form.AppField
            name="groups"
            mode="array"
            validators={{
              onChangeListenTo: ["source", ...KEYWORD_GROUP_FIELDS],
              onChange: ({ value, fieldApi }) =>
                antennaNeedsKeyword({
                  source: fieldApi.form.getFieldValue("source"),
                  groups: value,
                })
                  ? t("antennaEditor.needKeyword")
                  : undefined,
            }}
          >
            {(list) => (
              <list.Field
                label={t("antennaEditor.keywords")}
                hint={t("antennaEditor.keywordsHint")}
              >
                {(groups: string[]) => (
                  <View className="gap-3">
                    {groups.map((_, index) => (
                      <FieldRow key={index}>
                        <View className="flex-1">
                          <form.AppField
                            name={`groups[${index}]`}
                            validators={{ onChange: keywordGroupRule }}
                          >
                            {(field) => (
                              <field.TextField
                                live
                                namespace={NS}
                                testID={`antenna-group-${index}`}
                                label={t("antennaEditor.group", { index: index + 1 })}
                                placeholder={t("antennaEditor.groupPlaceholder")}
                                autoCapitalize="none"
                              />
                            )}
                          </form.AppField>
                        </View>
                        {groups.length > 1 && (
                          <View className="pb-1">
                            <IconButton
                              testID={`antenna-group-${index}-remove`}
                              label={t("antennaEditor.removeGroup", { index: index + 1 })}
                              icon={<X size={18} color={colors["ink-soft"]} />}
                              onPress={() => list.removeValue(index)}
                            />
                          </View>
                        )}
                      </FieldRow>
                    ))}
                    {groups.length < KEYWORD_GROUPS_MAX && (
                      <Button
                        testID="antenna-group-add"
                        variant="secondary"
                        size="sm"
                        icon={<Plus size={16} color={colors.ink} />}
                        onPress={() => list.pushValue("")}
                      >
                        {t("antennaEditor.addGroup")}
                      </Button>
                    )}
                  </View>
                )}
              </list.Field>
            )}
          </form.AppField>
          <form.AppField name="exclude" validators={{ onChange: excludeWordsRule }}>
            {(field) => (
              <field.TextField
                live
                namespace={NS}
                testID="antenna-exclude"
                label={t("antennaEditor.exclude")}
                placeholder={t("antennaEditor.excludePlaceholder")}
                autoCapitalize="none"
                hint={t("antennaEditor.excludeHint", { max: EXCLUDE_WORDS_MAX })}
              />
            )}
          </form.AppField>
          <View className="overflow-hidden rounded-card bg-surface-2">
            {SWITCHES.map((name) => (
              <form.AppField key={name} name={name}>
                {(field) => (
                  <field.Control>
                    {(on: boolean, change) => (
                      <SwitchRow
                        testID={`antenna-${name}`}
                        label={t(`antennaEditor.${name}`)}
                        value={on}
                        onChange={change}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            ))}
          </View>
        </SentFields>
        <form.AppForm>
          <form.SubmitButton testID="antenna-save" block>
            {antenna ? t("antennaEditor.save") : t("antennaEditor.create")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
    </Sheet>
  );
}

/** How many of the people found are offered, as on the web. */
const FOUND_MAX = 5;

/** The accounts of an antenna of accounts, for its form's `users`: the chosen ones, and a search to add more. */
function UsersPicker() {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const field = useFieldContext<common.UserSummary[]>();
  const users = useStore(field.store, (state) => state.value);
  const [text, setText] = useState("");
  const [query] = useDebounce(text.trim(), 300);
  const results = useUserSearch(query);
  const chosen = new Set(users.map((user) => user.id));
  const found = (results.data ?? [])
    .flatMap(({ user }) => (user && !chosen.has(user.id) ? [user] : []))
    .slice(0, FOUND_MAX);
  return (
    <View className="gap-3">
      <FormField<common.UserSummary[]>
        namespace={NS}
        label={t("antennaEditor.users")}
        hint={t("antennaEditor.usersHint", { count: users.length, max: ANTENNA_USERS_MAX })}
      >
        {(chosen, change) => (
          <View className="flex-row flex-wrap gap-1.5">
            {chosen.map((user) => (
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
                  onPress={() => change(chosen.filter((item) => item.id !== user.id))}
                />
              </View>
            ))}
          </View>
        )}
      </FormField>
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
                    field.handleChange([...users, user]);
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
