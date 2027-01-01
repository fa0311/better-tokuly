import { useStore } from "@tanstack/react-form";
import { type common, media } from "@tokuly/api";
import { imageUrl } from "@tokuly/core/community";
import {
  CURRENCIES,
  EMPTY_FORM,
  PLAN_EMOJI,
  type PlanCircle,
  type PlanFormValue,
  reminderChoices,
  timeProblem,
  type WhenKind,
} from "@tokuly/core/plans";
import {
  capacityRule,
  onlineUrlRule,
  PLACE_ADDRESS_MAX,
  PLACE_NAME_MAX,
  PLAN_TITLE_MAX,
  placeAddressRule,
  placeNameRule,
  planDescriptionRule,
  planTitleRule,
} from "@tokuly/core/plans/rules";
import { ChevronDown, MapPinned, SmilePlus } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { PeopleField } from "#/components/people-picker";
import { usePictureUpload } from "#/components/picture-upload";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { FieldRow } from "#/components/ui/field";
import { withForm } from "#/components/ui/form";
import { Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiPicker } from "#/features/engagement";
import { type MediaRules, useAddMedia } from "#/features/media";
import { PickPlaceDialog } from "#/features/places/find-place";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { planTimeZone } from "../dates";
import type { LatLng } from "./pin-picker";

/** A plan's cover, shown 3:1 on its page. */
const COVER: MediaRules = { kinds: ["image"], max: 1, aspect: 3 };

// The map library is big: it loads when a pin is put up.
const PinPicker = onDemand(() => import("./pin-picker").then((module) => module.default), "notice");

/** The fields the time's check reads: a change of any of them checks the time again. */
const TIME_FIELDS = ["when", "time", "hasEnd", "endDate", "endTime"] as const;

/**
 * The fields of a plan, for creating and for editing one, by the rules of
 * `@tokuly/core/plans`, as the app's.
 * `invitees` is shown only `withInvitees` (a new plan: people are added to
 * an existing one from its page). `offered` is the community the plan may be for instead of for
 * friends, where the viewer may plan for it; whose plan it is does not change afterwards.
 */
export const PlanFields = withForm({
  defaultValues: EMPTY_FORM,
  props: {
    withInvitees: false,
    offered: undefined as PlanCircle | undefined,
    /** The cover it has. */
    cover: undefined as common.Image | undefined,
    /** A cover is on its way: the form waits for it. */
    onBusy: (_busy: boolean) => {},
  },
  render: function PlanFieldsRender({ form, withInvitees, offered, cover, onBusy }) {
    const { t } = useTranslation(["plans", "places"]);
    const [more, setMore] = useState(false);
    const [finding, setFinding] = useState(false);
    const [circle, when, hasEnd, date, online, placeName, pinning, remindMinutesBefore, currency] =
      useStore(
        form.store,
        (state) =>
          [
            state.values.circle,
            state.values.when,
            state.values.hasEnd,
            state.values.date,
            state.values.online,
            state.values.placeName,
            state.values.pinning,
            state.values.remindMinutesBefore,
            state.values.currency,
          ] as const,
      );
    const named = placeName.trim() !== "";
    // A wrong capacity keeps the folded settings open: a field that is not mounted is not checked.
    const capacityWrong = useStore(
      form.store,
      (state) => (state.fieldMeta.capacity?.errors.length ?? 0) > 0,
    );
    const open = more || capacityWrong;

    return (
      <div className="flex flex-col gap-5">
        {offered && (
          <form.AppField name="circle">
            {(field) => (
              <div className="flex flex-col gap-2">
                <p className="px-1 text-sm font-bold text-ink-soft">{t("plan.form.circle")}</p>
                <ChoiceChips<"friends" | "community">
                  wrap
                  label={t("plan.form.circle")}
                  value={circle ? "community" : "friends"}
                  onChange={(next) =>
                    field.handleChange(next === "community" ? offered : undefined)
                  }
                  options={[
                    { value: "community", label: offered.name },
                    { value: "friends", label: t("plan.form.circleFriends") },
                  ]}
                />
                {circle && (
                  <p className="px-1 text-sm text-ink-soft">
                    {t("plan.form.circleHint", { name: offered.name })}
                  </p>
                )}
              </div>
            )}
          </form.AppField>
        )}
        <form.AppField name="emoji">
          {(emojiField) => (
            <>
              <FieldRow className="flex items-end gap-3">
                <emojiField.Control>
                  {(emoji: string, change) => (
                    <EmojiPicker
                      side="bottom"
                      onPick={change}
                      trigger={
                        <button
                          type="button"
                          aria-label={t("plan.form.emoji")}
                          className="pressable sticker grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-soft text-3xl"
                        >
                          {emoji || <SmilePlus className="size-6 text-ink-soft" />}
                        </button>
                      }
                    />
                  )}
                </emojiField.Control>
                <form.AppField name="title" validators={{ onChange: planTitleRule }}>
                  {(field) => (
                    <field.TextField
                      namespace="plans"
                      className="min-w-0 flex-1"
                      label={t("plan.form.title")}
                      placeholder={t("plan.form.titlePlaceholder")}
                      maxLength={PLAN_TITLE_MAX}
                    />
                  )}
                </form.AppField>
              </FieldRow>
              <emojiField.Control>
                {(emoji: string, change) => (
                  <div className="scrollbar-none -mx-1 -mt-2 flex gap-1.5 overflow-x-auto px-1 py-1">
                    {PLAN_EMOJI.map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        aria-label={quick}
                        aria-pressed={emoji === quick}
                        onClick={() => change(emoji === quick ? "" : quick)}
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-xl border-2 text-xl",
                          emoji === quick
                            ? "border-ink bg-lime"
                            : "border-transparent bg-surface-2",
                        )}
                      >
                        {quick}
                      </button>
                    ))}
                  </div>
                )}
              </emojiField.Control>
            </>
          )}
        </form.AppField>

        <div className="flex flex-col gap-2">
          <p className="px-1 text-sm font-bold text-ink-soft">{t("plan.form.when")}</p>
          <form.AppField name="when">
            {(field) => (
              <ChoiceChips<WhenKind>
                wrap
                label={t("plan.form.when")}
                value={when}
                onChange={field.handleChange}
                options={[
                  { value: "tbd", label: t("plan.form.whenTbd") },
                  { value: "date", label: t("plan.form.whenDate") },
                  { value: "time", label: t("plan.form.whenTime") },
                ]}
              />
            )}
          </form.AppField>
          {when === "tbd" ? (
            <p className="px-1 text-sm text-ink-soft">{t("plan.form.tbdHint")}</p>
          ) : (
            <div className="flex flex-col gap-3 rounded-card bg-surface-2 p-3">
              <FieldRow className="grid grid-cols-2 gap-3">
                <form.AppField
                  name="date"
                  validators={{
                    onChangeListenTo: [...TIME_FIELDS],
                    onChange: ({ fieldApi }) => {
                      const problem = timeProblem(fieldApi.form.state.values, planTimeZone());
                      return problem ? t(`plan.form.errors.${problem}`) : undefined;
                    },
                  }}
                >
                  {(field) => (
                    <field.TextField
                      live
                      type="date"
                      label={t("plan.form.date")}
                      className={when === "date" ? "col-span-2" : undefined}
                    />
                  )}
                </form.AppField>
                {when === "time" && (
                  <form.AppField name="time">
                    {(field) => <field.TextField type="time" label={t("plan.form.time")} />}
                  </form.AppField>
                )}
              </FieldRow>
              <form.AppField name="hasEnd">
                {(field) => (
                  <SwitchRow
                    label={t("plan.form.hasEnd")}
                    checked={hasEnd}
                    onChange={(next) => {
                      field.handleChange(next);
                      if (!form.getFieldValue("endDate")) form.setFieldValue("endDate", date);
                    }}
                  />
                )}
              </form.AppField>
              {hasEnd && (
                <div className="grid grid-cols-2 gap-3">
                  <form.AppField name="endDate">
                    {(field) => (
                      <field.TextField
                        type="date"
                        label={t("plan.form.endDate")}
                        min={date}
                        className={when === "date" ? "col-span-2" : undefined}
                      />
                    )}
                  </form.AppField>
                  {when === "time" && (
                    <form.AppField name="endTime">
                      {(field) => <field.TextField type="time" label={t("plan.form.endTime")} />}
                    </form.AppField>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <form.AppField name="online">
          {(field) => (
            <SwitchRow
              label={t("plan.form.online")}
              hint={t("plan.form.onlineHint")}
              checked={online}
              onChange={field.handleChange}
            />
          )}
        </form.AppField>
        {online && (
          <form.AppField name="onlineUrl" validators={{ onChange: onlineUrlRule }}>
            {(field) => (
              <field.TextField
                kind="url"
                live
                namespace="plans"
                label={t("plan.form.url")}
                hint={t("plan.onlineUrlHint")}
                placeholder="https://"
              />
            )}
          </form.AppField>
        )}

        {/* Folded, not unmounted: what was written is still there when it is not online after all. */}
        <div className={cn("flex-col gap-3", online ? "hidden" : "flex")}>
          <form.AppField name="placeName" validators={{ onChange: placeNameRule }}>
            {(field) => (
              <field.TextField
                live
                namespace="plans"
                label={t("plan.form.place")}
                placeholder={t("plan.form.placePlaceholder")}
                maxLength={PLACE_NAME_MAX}
              />
            )}
          </form.AppField>
          <Button
            variant="secondary"
            size="sm"
            className="self-start"
            icon={<MapPinned className="size-4" />}
            onClick={() => setFinding(true)}
          >
            {t("places:search.label")}
          </Button>
          {finding && (
            <PickPlaceDialog
              forOthers
              onClose={() => setFinding(false)}
              onPick={({ placeId, name, address, location }) => {
                form.setFieldValue("placeName", name);
                form.setFieldValue("address", address);
                form.setFieldValue("picked", { name, placeId, location });
                form.setFieldValue("pin", location);
                form.setFieldValue("pinning", Boolean(location));
              }}
            />
          )}
          {/* There before the place has a name, off until then: typing it moves nothing. */}
          <form.AppField name="address" validators={{ onChange: placeAddressRule }}>
            {(field) => (
              <field.TextField
                live
                disabled={!named}
                namespace="plans"
                aria-label={t("plan.form.address")}
                placeholder={t("plan.form.addressPlaceholder")}
                maxLength={PLACE_ADDRESS_MAX}
              />
            )}
          </form.AppField>
          <form.AppField name="pinning">
            {(field) => (
              <SwitchRow
                label={t("plan.form.pin")}
                checked={pinning}
                disabled={!named}
                onChange={field.handleChange}
              />
            )}
          </form.AppField>
          {pinning && !online && (
            <div inert={!named} className={cn(!named && "opacity-50")}>
              <Suspense fallback={<Skeleton className="h-56" />}>
                <form.AppField name="pin">
                  {(field) => (
                    <field.Control>
                      {(value: LatLng | undefined, change) => (
                        <PinPicker value={value} onChange={change} />
                      )}
                    </field.Control>
                  )}
                </form.AppField>
              </Suspense>
            </div>
          )}
        </div>

        {withInvitees && !circle && (
          <form.AppField name="invitees">
            {(field) => (
              <field.Control>
                {(invitees: common.UserSummary[], change) => (
                  <PeopleField
                    label={t("plan.form.invitees")}
                    picked={invitees}
                    onChange={change}
                    addLabel={t("plan.form.addInvitees")}
                    title={t("plan.form.inviteesTitle")}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        )}

        <form.AppField name="description" validators={{ onChange: planDescriptionRule }}>
          {(field) => (
            <field.TextArea
              live
              namespace="plans"
              label={t("plan.form.description")}
              placeholder={t("plan.form.descriptionPlaceholder")}
            />
          )}
        </form.AppField>

        <form.AppField name="cover">
          {(field) => (
            <CoverField
              value={field.state.value}
              had={cover}
              onChange={field.handleChange}
              onBusy={onBusy}
            />
          )}
        </form.AppField>

        <div>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setMore(!open)}
            className="flex items-center gap-1 px-1 text-sm font-bold text-ink-soft hover:text-ink"
          >
            {t("plan.form.more")}
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          </button>
          {/* Folded, not unmounted: the capacity is still checked when the form is sent. */}
          <div
            className={cn(
              "mt-2 flex-col gap-2 rounded-card bg-surface-2 p-3",
              open ? "flex" : "hidden",
            )}
          >
            <form.AppField name="remindDayBefore">
              {(field) => (
                <field.Control>
                  {(checked: boolean, change) => (
                    <SwitchRow
                      label={t("plan.form.remindDayBefore")}
                      checked={checked}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
            <form.AppField name="remindMinutesBefore">
              {(field) => (
                <SelectField
                  label={t("plan.form.remindBefore")}
                  value={String(remindMinutesBefore)}
                  onChange={(minutes) => field.handleChange(Number(minutes))}
                  options={reminderChoices(remindMinutesBefore).map((minutes) => ({
                    value: String(minutes),
                    label:
                      minutes === 0
                        ? t("plan.form.remindOff")
                        : t("plan.form.remindMinutes", { count: minutes }),
                  }))}
                />
              )}
            </form.AppField>
            {!circle && (
              <form.AppField name="guestsCanInvite">
                {(field) => (
                  <field.Control>
                    {(checked: boolean, change) => (
                      <SwitchRow
                        label={t("plan.form.guestsCanInvite")}
                        hint={t("plan.form.guestsCanInviteHint")}
                        checked={checked}
                        onChange={change}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            )}
            <form.AppField name="capacity" validators={{ onChange: capacityRule }}>
              {(field) => (
                <field.TextField
                  kind="whole"
                  live
                  namespace="plans"
                  label={t("plan.form.capacity")}
                  hint={t("plan.form.capacityHint")}
                  placeholder={t("plan.form.capacityPlaceholder")}
                />
              )}
            </form.AppField>
            <form.AppField name="currency">
              {(field) => (
                <SelectField
                  label={t("plan.form.currency")}
                  value={currency}
                  onChange={field.handleChange}
                  options={[...new Set([...CURRENCIES, currency])].map((code) => ({
                    value: code,
                    label: code,
                  }))}
                />
              )}
            </form.AppField>
          </div>
        </div>
      </div>
    );
  },
});

/** The picture above a plan. Its box is there from the start: nothing moves when one is picked. */
function CoverField({
  value,
  had,
  onChange,
  onBusy,
}: {
  value: PlanFormValue["cover"];
  had: common.Image | undefined;
  onChange(cover: PlanFormValue["cover"]): void;
  onBusy(busy: boolean): void;
}) {
  const { t } = useTranslation(["plans", "community"]);
  const picture = usePictureUpload({
    purpose: media.AssetPurpose.COMMUNITY_BANNER,
    namespace: "plans",
  });
  const send = async (picked: File) => {
    const sent = await picture.send(picked);
    if (sent) onChange({ assetId: sent.asset.id, preview: sent.url });
  };
  const file = useAddMedia({ rules: COVER, onAdd: ([picked]) => picked && void send(picked) });
  const { busy } = picture;
  useEffect(() => onBusy(busy), [onBusy, busy]);
  const url =
    picture.sending ?? (value === null ? undefined : (value?.preview ?? imageUrl(had, 640)));
  return (
    <div>
      <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("plan.form.cover")}</p>
      <div className="relative mb-2 grid aspect-[3/1] w-full place-items-center overflow-hidden rounded-2xl border-2 border-line bg-surface-2 text-xs text-ink-faint">
        {url ? (
          <img src={url} alt="" className="size-full object-cover" />
        ) : (
          t("community:art.none")
        )}
        {picture.veil}
      </div>
      {file.node}
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" loading={busy} onClick={file.open}>
          {url ? t("community:art.change") : t("community:art.choose")}
        </Button>
        {url && !busy && (
          <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
            {t("community:art.remove")}
          </Button>
        )}
      </div>
    </div>
  );
}
