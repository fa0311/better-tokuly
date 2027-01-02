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
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import {
  reasonOf,
  SentFields,
  savedWhole,
  showRefusal,
  useAppForm,
  useFieldContext,
  useSubmitting,
} from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { NotRead, notRead, Section } from "#/components/page";
import { PeopleField } from "#/components/people-picker";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FieldRow } from "#/components/text-field";
import { useTheme } from "#/lib/theme";
import { useSaveAntenna } from "./antenna-actions";
import { useLists } from "./lists/data";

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
  const save = useSaveAntenna(antenna, (saved) => onSaved?.(saved));
  const lists = useLists();
  const form = useAppForm({
    defaultValues: antennaDraft(antenna),
    onSubmit: async ({ value, formApi }) => {
      try {
        if (!(await save.mutateAsync(value))) return;
        if (!antenna || savedWhole(formApi, value)) onClose();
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
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
        footer={
          <form.AppForm>
            <form.UnsentFields />
            <form.SubmitButton testID="antenna-save" block>
              {antenna ? t("antennaEditor.save") : t("antennaEditor.create")}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <Heading level={3} centered>
          {antenna ? t("antennaEditor.editTitle") : t("antennaEditor.createTitle")}
        </Heading>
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
                    wrap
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
                        wrap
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
              {(field) => (
                <View className="gap-1.5">
                  <UsersField />
                  <field.Errors namespace={NS} />
                </View>
              )}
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
                                kind="verbatim"
                                live
                                namespace={NS}
                                testID={`antenna-group-${index}`}
                                label={t("antennaEditor.group", { index: index + 1 })}
                                placeholder={t("antennaEditor.groupPlaceholder")}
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
                kind="verbatim"
                live
                namespace={NS}
                testID="antenna-exclude"
                label={t("antennaEditor.exclude")}
                placeholder={t("antennaEditor.excludePlaceholder")}
                hint={t("antennaEditor.excludeHint", { max: EXCLUDE_WORDS_MAX })}
              />
            )}
          </form.AppField>
          <Section onSheet>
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
          </Section>
        </SentFields>
      </FormScrollView>
    </Sheet>
  );
}

/** The accounts of an antenna of accounts, for its form's `users`. */
function UsersField() {
  const { t } = useTranslation(NS);
  const field = useFieldContext<common.UserSummary[]>();
  const users = useStore(field.store, (state) => state.value);
  return (
    <PeopleField
      testID="antenna-user"
      label={`${t("antennaEditor.users")} · ${t("antennaEditor.usersHint", { count: users.length, max: ANTENNA_USERS_MAX })}`}
      title={t("antennaEditor.users")}
      from="everybody"
      withMe
      limit={ANTENNA_USERS_MAX}
      picked={users}
      onChange={field.handleChange}
    />
  );
}
