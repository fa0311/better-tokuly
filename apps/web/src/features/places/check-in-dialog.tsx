import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type common, geo, maxItems } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { mapKeys } from "@tokuly/core/map";
import { checkInWhere, type FoundPlace, nearbyPlaces, placeEmoji } from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import {
  CHECK_IN_FIELD_OF_REASON,
  CHECK_IN_MESSAGE_MAX,
  checkInMessageRule,
} from "@tokuly/core/places/rules";
import { MapPinned } from "lucide-react";
import { useState } from "react";
import { PeopleField } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead } from "#/components/ui/not-read";
import { Spinner } from "#/components/ui/spinner";
import { useNextStep } from "#/features/engagement/next-step";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { currentPosition, type LatLng, placeClient, placeKeys, refusedPosition } from "./api";
import { GazetteerCredit } from "./credit";
import { PickPlaceDialog } from "./find-place";

const MAX_TAGGED = maxItems(geo.CheckInRequestSchema, "withUserIds") ?? Infinity;

/** The place chosen: one around, or one that was looked for; null is where the device is. */
type Where = (Pick<FoundPlace, "placeId"> & Partial<Pick<FoundPlace, "location">>) | null;

/** Where a check-in goes when the caller already knows: a place, or a point with a name to show. */
export interface CheckInTarget {
  placeId?: string;
  position?: LatLng;
  name: string;
}

/**
 * "I'm here": checks in at `target`, or — without one — wherever the device
 * is, with the places around it to choose from, or a place that is looked for. A message
 * and tagged friends are optional.
 */
export function CheckInDialog({
  open,
  onOpenChange,
  target,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  target?: CheckInTarget;
}) {
  const { t, i18n } = useTranslation("places");
  const queryClient = useQueryClient();
  const next = useNextStep(AFTER.checkedIn);
  // Unread is quiet: `NoPosition` says it, with its own other try.
  const here = useQuery({
    queryKey: ["geo", "device-position"],
    queryFn: currentPosition,
    enabled: open && !target,
    staleTime: 30_000,
    retry: false,
  });
  const position = here.data;
  // Unread is quiet: only the name beside "here" is missing.
  const area = useQuery({
    queryKey: position ? placeKeys.reverse(position, i18n.language) : ["geo", "reverse", "none"],
    queryFn: () => placeClient().reverseGeocode({ position: position!, language: i18n.language }),
    enabled: open && !target && Boolean(position),
    staleTime: 10 * 60_000,
    retry: false,
  });
  const around = useQuery({
    queryKey: placeKeys.search("", position ?? null),
    queryFn: () => placeClient().searchPlaces({ query: "", near: position!, limit: 10 }),
    enabled: open && !target && Boolean(position),
    staleTime: 60_000,
    retry: false,
  });
  const nearby = position ? nearbyPlaces(around.data?.results ?? [], position) : [];

  const form = useAppForm({
    defaultValues: { message: "", tagged: [] as common.UserSummary[], place: null as Where },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { visit } = await placeClient().checkIn({
          where: checkInWhere(
            target?.placeId ?? value.place?.placeId,
            target?.position ?? value.place?.location ?? position,
          ),
          message: value.message.trim(),
          withUserIds: value.tagged.map(({ id }) => id),
        });
        void queryClient.invalidateQueries({ queryKey: ["geo"] });
        void queryClient.invalidateQueries({ queryKey: mapKeys.happenings });
        void queryClient.invalidateQueries({ queryKey: mapKeys.happeningDays });
        onOpenChange(false);
        const { place, center } = visit ?? {};
        say(
          PLACES_ANSWERS,
          "checkIn.done",
          {},
          {
            ...next(
              place ? { place } : center ? { point: { lat: center.lat, lng: center.lng } } : {},
            ),
          },
        );
      } catch (error) {
        showRefusal(formApi, error, CHECK_IN_FIELD_OF_REASON, "places");
      }
    },
  });
  const { tagged, place: picked } = useStore(form.store, (state) => state.values);
  const pick = (place: Where) => form.setFieldValue("place", place);
  const [finding, setFinding] = useState(false);
  /** Looked for and chosen: it stands among the choices until another one is looked for. */
  const [found, setFound] = useState<FoundPlace>();

  const ready = Boolean(target ?? picked ?? position);
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("checkIn.title")}
        description={t("checkIn.lead")}
        cancelLabel={false}
        submitLabel={t("checkIn.submit")}
        submitProps={{ disabled: !ready }}
        formClassName="flex flex-col gap-5"
      >
        {target ? (
          <p className="rounded-2xl bg-surface-2 px-4 py-3 font-black">📍 {target.name}</p>
        ) : (
          <WhereField onFind={() => setFinding(true)}>
            {!position && !found ? (
              <NoPosition
                searching={here.isPending || here.isFetching}
                refused={here.data === null || refusedPosition(here.error)}
                retry={() => void here.refetch()}
              />
            ) : (
              <>
                {/* One line on a phone, so that what is under it stays as the places arrive. */}
                <div className="scrollbar-none flex gap-2 max-sm:overflow-x-auto max-sm:pb-1 max-sm:*:shrink-0 sm:flex-wrap">
                  {found && (
                    <Choice selected={picked === found} onSelect={() => pick(found)}>
                      {found.emoji} {found.name}
                    </Choice>
                  )}
                  {position && (
                    <Choice selected={picked === null} onSelect={() => pick(null)}>
                      📍{" "}
                      {area.data?.result?.name
                        ? t("checkIn.hereNamed", { name: area.data.result.name })
                        : t("checkIn.here")}
                    </Choice>
                  )}
                  {nearby
                    .filter(({ id }) => id !== found?.placeId)
                    .map((place) => (
                      <Choice
                        key={place.id}
                        selected={picked?.placeId === place.id}
                        onSelect={() => pick({ placeId: place.id })}
                      >
                        {placeEmoji(place)} {place.name}
                      </Choice>
                    ))}
                </div>
                {around.isLoadingError && <NotRead compact query={around} namespace="places" />}
                {area.data?.result?.name && <GazetteerCredit className="mt-1.5 px-1" />}
              </>
            )}
          </WhereField>
        )}

        <form.AppField name="message" validators={{ onChange: checkInMessageRule }}>
          {(field) => (
            <field.TextArea
              namespace="places"
              label={t("checkIn.message")}
              placeholder={t("checkIn.messagePlaceholder")}
              maxLength={CHECK_IN_MESSAGE_MAX}
              rows={2}
            />
          )}
        </form.AppField>

        <PeopleField
          label={t("checkIn.with")}
          title={t("checkIn.with")}
          limit={MAX_TAGGED}
          picked={tagged}
          onChange={(users) => form.setFieldValue("tagged", users)}
        />
        <p className="text-xs text-ink-faint">{t("checkIn.audience")}</p>
      </FormDialog>
      {finding && (
        <PickPlaceDialog
          onClose={() => setFinding(false)}
          onPick={(place) => {
            setFound(place);
            pick(place);
          }}
        />
      )}
    </form.AppForm>
  );
}

/** Where the check-in goes; the same height while the place is searched, not found and found. */
function WhereField({ children, onFind }: { children: React.ReactNode; onFind(): void }) {
  const { t } = useTranslation("places");
  return (
    <fieldset>
      <legend className="px-1 text-sm font-bold text-ink-soft">{t("checkIn.where")}</legend>
      <div className="mt-1.5 min-h-17">{children}</div>
      <Button
        variant="secondary"
        size="sm"
        className="mt-2"
        icon={<MapPinned className="size-4" />}
        onClick={onFind}
      >
        {t("pick.other")}
      </Button>
    </fieldset>
  );
}

/** Stands in for the places: the device is still asked, or it did not say. */
function NoPosition({
  searching,
  refused,
  retry,
}: {
  searching: boolean;
  /** The person, or their browser, does not let us ask. */
  refused: boolean;
  retry(): void;
}) {
  const { t } = useTranslation("places");
  return (
    <div className="flex min-h-17 items-center gap-3 rounded-2xl bg-surface-2 px-4 py-2 text-sm font-bold text-ink-soft">
      {searching ? (
        <p role="status" className="flex items-center gap-3">
          <Spinner className="size-5" />
          {t("checkIn.searching")}
        </p>
      ) : (
        <>
          <p role="alert" className="min-w-0 flex-1 text-balance [word-break:auto-phrase]">
            {refused ? t("checkIn.positionOff") : t("checkIn.noPosition")}
          </p>
          <Button size="sm" variant="secondary" className="shrink-0" onClick={retry}>
            {t("checkIn.searchAgain")}
          </Button>
        </>
      )}
    </div>
  );
}

function Choice({
  selected,
  onSelect,
  children,
}: {
  selected: boolean;
  onSelect(): void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "pressable max-w-full truncate rounded-full border-2 px-4 py-2 text-sm font-black",
        selected ? "border-ink bg-lime text-[#17122b]" : "border-line bg-surface text-ink-soft",
      )}
    >
      {children}
    </button>
  );
}
