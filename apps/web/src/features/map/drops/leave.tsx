import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type common, media } from "@tokuly/api";
import {
  DROP_FIELD_OF_REASON,
  DROP_PEOPLE_MAX,
  DROP_PICTURES_MAX,
  DROP_TEXT_MAX,
  type DropAttempt,
  type DropDraft,
  type DropSpot,
  dropAttempt,
  dropTextRule,
  leaveDrop,
  mayLeave,
  WHOM,
  type Whom,
} from "@tokuly/core/drops";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import { ImagePlus, Smile, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { PeoplePicker } from "#/components/people-picker";
import { buttonLook } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SelectField } from "#/components/ui/select";
import { circleClient } from "#/features/friends/follow-data";
import { useAddMedia } from "#/features/media";
import { UploadTile, useUploads } from "#/features/notes";
import { StampImage, StampPicker } from "#/features/stamps";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { dropClient } from "../data";
import { useMapUi } from "../ui-store";
import { GiftFields, useGiftChoice } from "./gift";

const EMPTY = {
  text: "",
  stamp: null as common.StampRef | null,
  whom: "friends" as Whom,
  circleId: "",
  people: [] as common.UserSummary[],
  giftCoins: 0,
  giftShares: 1,
};

/** A picture, the stamp and what adds one are of one size: adding moves nothing below them. */
const TILE = "size-20 shrink-0 rounded-2xl";
const ADD =
  "pressable grid place-items-center border-2 border-dashed border-line text-ink-soft hover:border-ink-faint hover:text-ink";

/**
 * Leaves a drop at a spot the person picked: a few words, pictures and a stamp, and whom it is for.
 * Where they are themselves plays no part in it.
 */
export function LeaveDropDialog({
  spot,
  onClose,
}: {
  spot: DropSpot & { name?: string };
  onClose(): void;
}) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  // The map goes on under the form; the drop lies where it was asked for.
  const [where] = useState(spot);
  const uploads = useUploads({
    purpose: () => media.AssetPurpose.DROP,
    maxItems: DROP_PICTURES_MAX,
  });
  const picker = useAddMedia({
    rules: { kinds: ["image"], max: DROP_PICTURES_MAX - uploads.uploads.length },
    onAdd: uploads.add,
    testId: "drop-pictures",
  });

  const draftOf = ({ stamp, people, ...value }: typeof EMPTY): DropDraft => ({
    ...value,
    peopleIds: people.map((user) => user.id),
    stampId: stamp?.id,
    pictureAssetIds: uploads.assetIds,
  });
  // What the server has not answered with: sent again, it is the same drop and is paid once.
  const last = useRef<DropAttempt>(undefined);
  const form = useAppForm({
    defaultValues: EMPTY,
    onSubmit: async ({ value, formApi }) => {
      try {
        last.current = dropAttempt(last.current, where, draftOf(value), () => crypto.randomUUID());
        const drop = await leaveDrop(queryClient, dropClient, last.current);
        toast.success(t("drops.form.done"));
        onClose();
        if (drop) useMapUi.getState().open({ kind: "drop", id: drop.id });
      } catch (error) {
        showRefusal(formApi, error, DROP_FIELD_OF_REASON, "map");
      }
    },
  });
  const values = useStore(form.store, (state) => state.values);
  const { stamp, whom, people, giftCoins, giftShares } = values;
  // Not while it is sent: the coins that leave for this drop are not missing for it.
  const sending = useStore(form.store, (state) => state.isSubmitting);
  const short = useGiftChoice(giftCoins).short && !sending;

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("drops.leave")}
        description={t("drops.form.lead")}
        cancelLabel={false}
        instead={
          short && (
            <Link to="/wallet/buy" className={buttonLook({ variant: "lime" })}>
              {t("drops.gift.buy")}
            </Link>
          )
        }
        submitLabel={
          giftCoins > 0
            ? t("drops.gift.submit", { coins: giftCoins.toLocaleString("en-US") })
            : t("drops.form.submit")
        }
        submitProps={{ disabled: uploads.busy || !mayLeave(draftOf(values)) }}
      >
        <p className="truncate rounded-2xl bg-surface-2 px-4 py-3 font-black">
          <span className="sr-only">{t("drops.form.where")} </span>
          <span aria-hidden>📍 </span>
          {where.name ?? t("drops.form.point")}
        </p>

        <form.AppField name="text" validators={{ onChange: dropTextRule }}>
          {(field) => (
            <field.TextArea
              label={t("drops.form.text")}
              placeholder={t("drops.form.placeholder")}
              maxLength={DROP_TEXT_MAX}
              rows={3}
            />
          )}
        </form.AppField>

        <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
          {uploads.uploads.map((upload) => (
            <UploadTile
              key={upload.key}
              upload={upload}
              onRemove={() => uploads.remove(upload.key)}
              className={TILE}
            />
          ))}
          {uploads.canAdd && (
            <button
              type="button"
              onClick={picker.open}
              aria-label={t("drops.form.addPicture")}
              className={`${TILE} ${ADD}`}
            >
              <ImagePlus className="size-6" />
            </button>
          )}
          {stamp ? (
            <span className={`${TILE} relative bg-surface-2 p-2`} data-testid="drop-stamp">
              <StampImage stamp={stamp} />
              <button
                type="button"
                aria-label={t("drops.form.removeStamp")}
                onClick={() => form.setFieldValue("stamp", null)}
                className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/65 text-white hover:bg-black/85"
              >
                <X className="size-4" />
              </button>
            </span>
          ) : (
            <StampPicker
              onPick={(picked) => form.setFieldValue("stamp", picked)}
              trigger={
                <button
                  type="button"
                  aria-label={t("drops.form.addStamp")}
                  className={`${TILE} ${ADD}`}
                >
                  <Smile className="size-6" />
                </button>
              }
            />
          )}
        </div>
        {picker.node}

        <SelectField<Whom>
          label={t("drops.form.whom")}
          value={whom}
          onChange={(next) => form.setFieldValue("whom", next)}
          options={WHOM.map(({ value, label }) => ({ value, label: t(label) }))}
        />
        {whom === "circle" && (
          <CirclePick
            value={values.circleId}
            onChange={(id) => form.setFieldValue("circleId", id)}
          />
        )}
        {whom === "people" && (
          <PeoplePicker
            picked={people}
            onChange={(next) => form.setFieldValue("people", next)}
            limit={DROP_PEOPLE_MAX}
            className="max-h-64 overflow-y-auto"
          />
        )}
        <GiftFields
          coins={giftCoins}
          shares={giftShares}
          short={short}
          onCoins={(coins) => form.setFieldValue("giftCoins", coins)}
          onShares={(shares) => form.setFieldValue("giftShares", shares)}
        />
        <p className="text-xs leading-relaxed text-ink-soft">{t("drops.form.told")}</p>
      </FormDialog>
    </form.AppForm>
  );
}

/** One of the person's circles; how to make one, to who has none. */
function CirclePick({ value, onChange }: { value: string; onChange(id: string): void }) {
  const { t } = useTranslation("map");
  const circles = useQuery({
    queryKey: circleKeys.list,
    queryFn: async ({ signal }) => (await circleClient().listCircles({}, { signal })).circles,
  });
  const own = circles.data?.filter((circle) => !isCloseFriends(circle));
  if (circles.isLoadingError)
    return <p className="px-1 text-sm text-ink-soft">{errorMessage(circles.error)}</p>;
  if (own?.length === 0)
    return <p className="px-1 text-sm text-ink-soft">{t("drops.form.circleNone")}</p>;
  return (
    <SelectField
      label={t("drops.form.circle")}
      value={value}
      onChange={onChange}
      disabled={!own}
      options={(own ?? []).map(({ id, emoji, name }) => ({ value: id, label: `${emoji} ${name}` }))}
    />
  );
}
