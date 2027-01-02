import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type common, notes } from "@tokuly/api";
import { ANTENNA_SOURCES, charCount, storeAntenna } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import {
  ANTENNA_FIELD_OF_REASON,
  ANTENNA_NAME_MAX,
  ANTENNA_USERS_MAX,
  antennaDraft,
  antennaInput,
  antennaNameRule,
  antennaNeedsKeyword,
  antennaUsersRule,
  EXCLUDE_WORDS_MAX,
  excludeWordsRule,
  KEYWORD_GROUP_FIELDS,
  KEYWORD_GROUPS_MAX,
  keywordGroupRule,
} from "@tokuly/core/notes/rules";
import { Plus, X } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { PeopleField } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { Dialog, DialogActions } from "#/components/ui/dialog";
import { reasonOf, refuseFields, savedWhole, useAppForm } from "#/components/ui/form";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { antennaClient, useLists } from "./lists-api";
import { LISTS_NS } from "./lists-editor";

/** Creating an antenna (`antenna` absent) or changing one. */
export function AntennaEditor({
  open,
  onOpenChange,
  antenna,
  onMade,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  antenna?: notes.Antenna;
  /** What a new antenna was made for; its own page opens when left out. */
  onMade?(antenna: notes.Antenna): void;
}) {
  const { t } = useTranslation("notelists");
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={antenna ? t("antennaEditor.editTitle") : t("antennaEditor.createTitle")}
    >
      {open && <AntennaForm antenna={antenna} onDone={() => onOpenChange(false)} onMade={onMade} />}
    </Dialog>
  );
}

function AntennaForm({
  antenna,
  onDone,
  onMade,
}: {
  antenna?: notes.Antenna;
  onDone(): void;
  onMade?(antenna: notes.Antenna): void;
}) {
  const { t } = useTranslation("notelists");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const radioName = useId();
  const lists = useLists();

  const form = useAppForm({
    defaultValues: antennaDraft(antenna),
    onSubmit: async ({ value, formApi }) => {
      const input = antennaInput(value);
      try {
        const saved = antenna
          ? (await antennaClient().updateAntenna({ antennaId: antenna.id, antenna: input })).antenna
          : (await antennaClient().createAntenna({ antenna: input })).antenna;
        if (saved) await storeAntenna(queryClient, saved);
        say(
          NOTES_ANSWERS,
          antenna ? "notelists:toast.antennaSaved" : "notelists:toast.antennaCreated",
        );
        if (!antenna || savedWhole(formApi, value)) onDone();
        if (antenna || !saved) return;
        if (onMade) onMade(saved);
        else void navigate({ to: "/notes/antennas/$antennaId", params: { antennaId: saved.id } });
      } catch (error) {
        const text = refuseFields(formApi, error, ANTENNA_FIELD_OF_REASON, LISTS_NS.namespace);
        if (text) toast.error(text);
      }
    },
  });
  const [name, source, groups] = useStore(form.store, (state) => [
    state.values.name,
    state.values.source,
    state.values.groups,
  ]);

  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
        <form.UnsentFields />
        <form.AppField name="name" validators={{ onChange: antennaNameRule }}>
          {(field) => (
            <field.TextField
              live
              namespace={LISTS_NS.namespace}
              label={t("antennaEditor.name")}
              placeholder={t("antennaEditor.namePlaceholder")}
              hint={`${charCount(name.trim())}/${ANTENNA_NAME_MAX}`}
              autoFocus
            />
          )}
        </form.AppField>

        <form.AppField name="source">
          {(field) => (
            <fieldset className="flex flex-col gap-1.5">
              <legend className="mb-1.5 px-1 text-sm font-bold text-ink-soft">
                {t("antennaEditor.source")}
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {ANTENNA_SOURCES.map((item) => (
                  <label
                    key={item.key}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-sm font-bold",
                      source === item.value ? "border-brand bg-surface-2" : "border-line",
                    )}
                  >
                    <input
                      type="radio"
                      name={radioName}
                      className="accent-[var(--color-brand)]"
                      checked={source === item.value}
                      onChange={() => field.handleChange(item.value)}
                    />
                    {t(`antennas.source.${item.key}`)}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </form.AppField>

        {source === notes.AntennaSource.LIST && (
          <form.AppField
            name="listId"
            validators={{
              onChange: ({ value }) => (value ? undefined : t("antennaEditor.needList")),
            }}
          >
            {(field) => (
              <fieldset className="flex flex-col gap-1">
                <legend className="mb-1.5 px-1 text-sm font-bold text-ink-soft">
                  {t("antennaEditor.chooseList")}
                </legend>
                <field.Control>
                  {(listId: string, change) =>
                    (lists.data ?? []).map((list) => (
                      <label
                        key={list.id}
                        className="flex cursor-pointer items-center gap-2 rounded-2xl px-3 py-2 font-bold hover:bg-surface-2"
                      >
                        <input
                          type="radio"
                          name={`${radioName}-list`}
                          checked={listId === list.id}
                          onChange={() => change(list.id)}
                        />
                        {list.name}
                      </label>
                    ))
                  }
                </field.Control>
                <field.Errors />
              </fieldset>
            )}
          </form.AppField>
        )}

        {source === notes.AntennaSource.USERS && (
          <form.AppField
            name="users"
            validators={{ onChange: ({ value }) => reasonOf(antennaUsersRule, value) }}
          >
            {(field) => (
              <div className="flex flex-col gap-1.5">
                <field.Control>
                  {(users: common.UserSummary[], change) => (
                    <PeopleField
                      label={`${t("antennaEditor.users")} · ${t("antennaEditor.usersHint", { count: users.length, max: ANTENNA_USERS_MAX })}`}
                      title={t("antennaEditor.users")}
                      from="everybody"
                      withMe
                      limit={ANTENNA_USERS_MAX}
                      picked={users}
                      onChange={change}
                    />
                  )}
                </field.Control>
                <field.Errors namespace={LISTS_NS.namespace} />
              </div>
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
            <div className="flex flex-col gap-3">
              <p className="px-1 text-sm font-bold text-ink-soft">{t("antennaEditor.keywords")}</p>
              <p className="px-1 text-xs text-ink-faint">{t("antennaEditor.keywordsHint")}</p>
              {groups.map((_, index) => (
                <div key={index} className="flex items-start gap-2">
                  <form.AppField
                    name={`groups[${index}]`}
                    validators={{ onChange: keywordGroupRule }}
                  >
                    {(field) => (
                      <field.TextField
                        live
                        namespace={LISTS_NS.namespace}
                        className="flex-1"
                        label={t("antennaEditor.group", { index: index + 1 })}
                        placeholder={t("antennaEditor.groupPlaceholder")}
                      />
                    )}
                  </form.AppField>
                  {groups.length > 1 && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="mt-7"
                      aria-label={t("antennaEditor.removeGroup", { index: index + 1 })}
                      onClick={() => list.removeValue(index)}
                    >
                      <X className="size-4" />
                    </Button>
                  )}
                </div>
              ))}
              {groups.length < KEYWORD_GROUPS_MAX && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="self-start"
                  icon={<Plus className="size-4" />}
                  onClick={() => list.pushValue("")}
                >
                  {t("antennaEditor.addGroup")}
                </Button>
              )}
              <list.Errors />
            </div>
          )}
        </form.AppField>

        <form.AppField name="exclude" validators={{ onChange: excludeWordsRule }}>
          {(field) => (
            <field.TextField
              live
              namespace={LISTS_NS.namespace}
              label={t("antennaEditor.exclude")}
              placeholder={t("antennaEditor.excludePlaceholder")}
              hint={t("antennaEditor.excludeHint", { max: EXCLUDE_WORDS_MAX })}
            />
          )}
        </form.AppField>

        <div className="flex flex-col">
          {(
            [
              ["withReplies", "antennaEditor.withReplies"],
              ["mediaOnly", "antennaEditor.mediaOnly"],
              ["notify", "antennaEditor.notify"],
            ] as const
          ).map(([name, label]) => (
            <form.AppField key={name} name={name}>
              {(field) => (
                <field.Control>
                  {(checked: boolean, change) => (
                    <SwitchRow label={t(label)} checked={checked} onChange={change} />
                  )}
                </field.Control>
              )}
            </form.AppField>
          ))}
        </div>

        <DialogActions>
          <form.SubmitButton block>
            {antenna ? t("antennaEditor.save") : t("antennaEditor.create")}
          </form.SubmitButton>
        </DialogActions>
      </form.Form>
    </form.AppForm>
  );
}
