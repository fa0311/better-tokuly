import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type common, fromDate, spaces, toMillis } from "@tokuly/api";
import { SPACE_FOR } from "@tokuly/core/audience/spaces";
import { answerSpace, parseTags, rememberSpace, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import {
  PLANNED_SPACE_FIELD_OF_REASON,
  SPACE_TAGS_MAX,
  SPACE_TITLE_MAX,
  spaceStartRule,
  spaceTagsRule,
  spaceTitleRule,
} from "@tokuly/core/spaces/rules";
import { useState } from "react";
import { AudienceField } from "#/components/audience-field";
import { PeopleField } from "#/components/people-picker";
import { Dialog, DialogActions } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { reasonOf, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { SelectField } from "#/components/ui/select";
import { Tabs } from "#/components/ui/tabs";
import { voice } from "#/features/voice";
import { accountTimeZone, zonedMoment } from "#/lib/account-time";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { spaceClient, useSpacesConfig } from "./api";
import { adoptSpace } from "./session";
import { inputsOf, minuteOf, suggestedStart } from "./when";

type Language = "none" | "ja" | "en";

/** Changes a room: its title, tags and language, and while it is ahead also who may come and when. */
export function SpaceForm({
  open,
  onOpenChange,
  space,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  space: spaces.Space;
}) {
  const { t } = useTranslation("spaces");
  // The fields start from the room each time the sheet opens.
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("form.editTitle")}
      className="sm:w-[min(34rem,calc(100vw-2rem))]"
    >
      {open && <SpaceFields space={space} onDone={() => onOpenChange(false)} />}
    </Dialog>
  );
}

/**
 * Opens a room on the spot, plans one, or changes one (`space`): title, tags, who may
 * come, the language, the time and friends to invite right away.
 */
export function SpaceFields({
  space,
  schedule,
  invited = [],
  onDone,
}: {
  /** The room being changed; without it the form creates one. */
  space?: spaces.Space;
  /** Opens on "schedule" rather than "start now" (creating only). */
  schedule?: boolean;
  /** Who a new one is started with: chosen already, and still to change. */
  invited?: common.UserSummary[];
  onDone(): void;
}) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const config = useSpacesConfig().data;
  const zone = accountTimeZone();
  const upcoming = space?.state === spaces.SpaceState.SCHEDULED;
  const planned = toMillis(space?.scheduledAt);

  const audioOff = config?.audioEnabled === false;
  const maxTags = config?.maxTags || SPACE_TAGS_MAX;
  const maxDays = config?.maxScheduleDays || 30;
  const [initialStart] = useState(() =>
    planned ? inputsOf(planned, zone) : suggestedStart(Date.now(), zone),
  );
  /** When the room starts by the date and time fields (ms), or none while they say no moment. */
  const momentOf = (date: string, clock: string) => {
    const minute = minuteOf(clock);
    return date && minute !== null ? zonedMoment(date, minute, zone) : undefined;
  };

  const form = useAppForm({
    defaultValues: {
      title: space?.title ?? "",
      tags: space ? space.tags.map((tag) => `#${tag}`).join(" ") : "",
      audience: space?.audience ?? spaces.SpaceAudience.FRIENDS,
      language: (space?.language === "ja" || space?.language === "en"
        ? space.language
        : "none") as Language,
      mode: (schedule || upcoming ? "later" : "now") as "now" | "later",
      date: initialStart.date,
      clock: initialStart.clock,
      invitees: invited,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await save(value);
        const saved = response?.space;
        if (!saved) return;
        // A room just made: nothing reads it yet (an edit's answer was stored as it came).
        if (!space) rememberSpace(queryClient, saved);
        void queryClient.invalidateQueries({ queryKey: spacesKeys.lists });
        if (!space || savedWhole(formApi, value)) onDone();
        if (space) return void say(SPACES_ANSWERS, "toast.saved");
        if ("credentials" in response) {
          void navigate({ to: "/spaces/$spaceId", params: { spaceId: saved.id } });
          await adoptSpace(queryClient, saved, response.credentials);
        } else {
          say(SPACES_ANSWERS, "toast.scheduled");
          void navigate({ to: "/spaces/$spaceId", params: { spaceId: saved.id } });
        }
      } catch (error) {
        showRefusal(formApi, error, PLANNED_SPACE_FIELD_OF_REASON, "spaces");
      }
    },
  });
  const [mode, invitees] = useStore(form.store, (state) => [
    state.values.mode,
    state.values.invitees,
  ]);

  async function save(value: typeof form.state.values) {
    // Going live takes the microphone: where the person talks now is left first, if they agree.
    if (!space && value.mode === "now" && !(await voice.mayLeaveFor({ kind: "space" })))
      return null;
    const at = value.mode === "later" ? momentOf(value.date, value.clock) : undefined;
    const when = at !== undefined ? fromDate(new Date(at)) : undefined;
    const shared = {
      title: value.title.trim(),
      tags: parseTags(value.tags),
      language: value.language === "none" ? "" : value.language,
    };
    if (!space) {
      const made = {
        ...shared,
        audience: value.audience,
        inviteeIds: value.invitees.map((user) => user.id),
      };
      return value.mode === "now"
        ? spaceClient().createSpace(made)
        : spaceClient().scheduleSpace({ ...made, scheduledAt: when });
    }
    return answerSpace(
      queryClient,
      space.id,
      spaceClient().updateSpace({
        spaceId: space.id,
        ...shared,
        setTags: true,
        // Who may come and when can only change while the room is still ahead.
        ...(upcoming ? { audience: value.audience, scheduledAt: when } : {}),
      }),
    );
  }

  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-5">
        <form.UnsentFields />
        <form.AppField
          name="title"
          validators={{ onChange: spaceTitleRule(config?.maxTitleLength || undefined) }}
        >
          {(field) => (
            <field.TextField
              namespace="spaces"
              label={t("form.title")}
              placeholder={t("form.titlePlaceholder")}
              maxLength={config?.maxTitleLength || SPACE_TITLE_MAX}
              autoFocus={!space}
            />
          )}
        </form.AppField>
        <form.AppField name="tags" validators={{ onChange: spaceTagsRule(maxTags) }}>
          {(field) => (
            <field.TextField
              live
              namespace="spaces"
              label={t("form.tags")}
              placeholder={t("form.tagsPlaceholder")}
              hint={t("form.tagsHint", { count: maxTags })}
            />
          )}
        </form.AppField>

        {(!space || upcoming) && (
          <form.AppField name="audience">
            {(field) => (
              <field.Control>
                {(audience: spaces.SpaceAudience, change) => (
                  <AudienceField
                    offer={SPACE_FOR}
                    value={audience}
                    onChange={change}
                    note={t("form.audienceNote")}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        )}

        <form.AppField name="language">
          {(field) => (
            <field.Control>
              {(language: Language, change) => (
                <SelectField<Language>
                  label={t("form.language")}
                  value={language}
                  onChange={change}
                  options={[
                    { value: "none", label: t("language.none") },
                    { value: "ja", label: t("language.ja") },
                    { value: "en", label: t("language.en") },
                  ]}
                />
              )}
            </field.Control>
          )}
        </form.AppField>

        {(!space || upcoming) && (
          <div className="flex flex-col gap-3">
            {!space && (
              <form.AppField name="mode">
                {(field) => (
                  <field.Control>
                    {(value: "now" | "later", change) => (
                      <Tabs<"now" | "later">
                        items={[
                          { value: "now", label: t("form.now") },
                          { value: "later", label: t("form.later") },
                        ]}
                        value={value}
                        onChange={change}
                        className="self-start"
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            )}
            {mode === "later" ? (
              <>
                <FieldRow className="grid grid-cols-2 gap-3">
                  <form.AppField
                    name="date"
                    validators={{
                      onChangeListenTo: ["clock", "mode"],
                      onChange: ({ value, fieldApi }) =>
                        fieldApi.form.getFieldValue("mode") === "later"
                          ? reasonOf(
                              spaceStartRule(Date.now(), maxDays),
                              momentOf(value, fieldApi.form.getFieldValue("clock")),
                            )
                          : undefined,
                    }}
                  >
                    {(field) => (
                      <field.TextField live namespace="spaces" type="date" label={t("form.date")} />
                    )}
                  </form.AppField>
                  <form.AppField name="clock">
                    {(field) => <field.TextField type="time" label={t("form.time")} />}
                  </form.AppField>
                </FieldRow>
                <p className="px-1 text-xs text-ink-faint">
                  {t("form.laterHint", { count: maxDays, days: maxDays })}
                </p>
              </>
            ) : (
              audioOff &&
              !space && (
                <p role="alert" className="px-1 text-sm font-bold text-danger">
                  {t("audioOff")}
                </p>
              )
            )}
          </div>
        )}

        {!space && (
          <form.AppField name="invitees">
            {(field) => (
              <PeopleField
                label={t("form.invitees")}
                picked={invitees}
                onChange={field.handleChange}
                addLabel={t("form.addInvitees")}
                title={t("form.pickInvitees")}
              />
            )}
          </form.AppField>
        )}

        <DialogActions>
          <form.SubmitButton size="lg" block disabled={!space && mode === "now" && audioOff}>
            {space ? t("form.save") : mode === "now" ? t("form.start") : t("form.schedule")}
          </form.SubmitButton>
        </DialogActions>
      </form.Form>
    </form.AppForm>
  );
}
