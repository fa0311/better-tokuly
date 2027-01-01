import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { common, maxItems, media, notes } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { STORY_FOR } from "@tokuly/core/audience";
import { STORY_CAPTION_MAX, STORY_TITLE_MAX, storyTitleRule } from "@tokuly/core/notes/rules";
import { STORIES_ANSWERS } from "@tokuly/core/stories/answers";
import { GripVertical, ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AudienceField } from "#/components/audience-field";
import { PeoplePicker } from "#/components/people-picker";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { IconTile } from "#/components/ui/icon-tile";
import { Sortable } from "#/components/ui/sortable";
import { UnsentChoices } from "#/components/unsent-choices";
import { LinkCard } from "#/features/engagement";
import { useNextStep } from "#/features/engagement/next-step";
import { useAddMedia, videoLimitOf } from "#/features/media";
import { charCount, type Upload, UploadTile, useUploads } from "#/features/notes";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { useGrowing } from "#/lib/grow";
import { say } from "#/lib/say";
import { takeShared } from "#/lib/shared-in";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { addStory, storyClient } from "./api";

const MAX_ITEMS = maxItems(notes.CreateStoryRequestSchema, "items") ?? Infinity;
/** A story for chosen friends can be shown to at most this many friends. */
const MAX_AUDIENCE = 150;

/** How high a caption grows, in pixels: five lines. */
const CAPTION_TALLEST = 136;

/** The key of the shared thing among the items; an upload has its own. */
const THING = "thing";

/** One item of the story being made, in the order it plays. */
type Item = { key: string; upload?: Upload };

/** `items` in the order they were dragged into; what was added since comes last. */
const inOrder = (items: Item[], order: string[]) =>
  items.toSorted((a, b) => place(order, a) - place(order, b));
const place = (order: string[], item: Item) => {
  const at = order.indexOf(item.key);
  return at < 0 ? order.length : at;
};

/**
 * Posts a story (記憶): 1–10 photos, videos or things in the order they will play,
 * each with an optional caption, under an optional title, for every friend
 * or for the friends picked here.
 */
export function CreateStoryDialog({
  onClose,
  thing,
}: {
  onClose(): void;
  /** The address of a thing being shared: it is there as the first item, and can be taken out. */
  thing?: string;
}) {
  const { t } = useTranslation("stories");
  const me = useMe();
  const queryClient = useQueryClient();
  const [shared, setShared] = useState(thing);
  const maxUploads = MAX_ITEMS - (shared ? 1 : 0);
  const uploads = useUploads({ purposes: () => [media.AssetPurpose.STORY], maxItems: maxUploads });
  const picker = useAddMedia({
    rules: {
      kinds: ["image", "video"],
      max: maxUploads - uploads.uploads.length,
      maxVideoSeconds: videoLimitOf(media.AssetPurpose.STORY),
    },
    onAdd: uploads.add,
    testId: "story-files",
  });
  // The pictures and videos another app shared, for a story made from the share page.
  useEffect(() => {
    const handed = takeShared("story");
    if (handed) picker.add(handed.files);
    // Once, when the dialog opens.
  }, []);
  const map = useOnTheMap();
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const next = useNextStep(AFTER.storyPosted);
  const form = useAppForm({
    defaultValues: {
      title: "",
      captions: {} as Record<string, string>,
      order: [] as string[],
      audience: common.Visibility.FRIENDS as common.Visibility,
      chosen: [] as common.UserSummary[],
      adultsOnly: false,
    },
    onSubmit: async ({ value, formApi }) => {
      const chosen = value.audience === common.Visibility.CHOSEN;
      try {
        const { story } = await storyClient().createStory({
          title: value.title.trim(),
          items: items.map(({ key, upload }) => ({
            content: upload
              ? { case: "assetId", value: upload.assetId ?? "" }
              : { case: "thingUrl", value: shared ?? "" },
            caption: (value.captions[key] ?? "").trim(),
          })),
          visibility: value.audience,
          chosenUserIds: chosen ? value.chosen.map((user) => user.id) : [],
          adultsOnly: value.adultsOnly,
          onMap: map.onMap,
          idempotencyKey,
        });
        if (story && me?.user) addStory(queryClient, story, me.user.id);
        say(
          STORIES_ANSWERS,
          "create.posted",
          {},
          { ...(story && next({ post: { kind: "story", id: story.id } })) },
        );
        onClose();
      } catch (error) {
        showRefusal(formApi, error, { TITLE_TOO_LONG: "title" }, "stories");
      }
    },
  });
  const { title, captions, order, audience, chosen } = useStore(
    form.store,
    (state) => state.values,
  );
  const items = inOrder(
    [
      ...(shared ? [{ key: THING }] : []),
      ...uploads.uploads.map((upload) => ({ key: upload.key, upload })),
    ],
    order,
  );
  const ready =
    items.length > 0 &&
    !uploads.busy &&
    (audience === common.Visibility.FRIENDS || chosen.length > 0);

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("create.title")}
        description={t("create.lead")}
        className="sm:w-[min(34rem,calc(100vw-2rem))]"
        cancelLabel={t("create.cancel")}
        submitLabel={t("create.post")}
        submitProps={{ disabled: !ready }}
        formClassName=""
      >
        <div
          data-testid="story-composer"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            picker.add(event.dataTransfer.files);
          }}
        >
          {picker.node}

          {items.length === 0 ? (
            <button
              type="button"
              onClick={picker.open}
              className="flex w-full flex-col items-center gap-2 rounded-card border-2 border-dashed border-line bg-surface-2 px-4 py-10 text-center hover:border-ink-faint"
            >
              <IconTile tint="bg-sun" size="2xl">
                <ImagePlus />
              </IconTile>
              <span className="font-black">{t("create.pick")}</span>
              <span className="text-sm text-ink-soft">
                {t("create.pickHint", { count: MAX_ITEMS })}
              </span>
            </button>
          ) : (
            <>
              <Sortable<Item>
                items={items}
                getKey={(item) => item.key}
                onReorder={(next) =>
                  form.setFieldValue(
                    "order",
                    next.map((item) => item.key),
                  )
                }
                className="flex flex-col gap-2"
              >
                {({ key, upload }, { grip }) => (
                  // Drawn by hand: a picture being composed, with the field of its caption beside it.
                  <div className="flex items-center gap-2 rounded-2xl bg-surface-2 p-2">
                    <button
                      type="button"
                      aria-label={t("create.move")}
                      className="grid h-16 w-6 shrink-0 place-items-center rounded-lg text-ink-faint hover:text-ink"
                      {...grip}
                    >
                      <GripVertical className="size-5" />
                    </button>
                    {upload ? (
                      <UploadTile
                        upload={upload}
                        onRemove={() => uploads.remove(upload.key)}
                        onRetry={() => uploads.retry(upload.key)}
                        className="size-16 shrink-0 rounded-xl"
                      />
                    ) : null}
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      {!upload && shared && (
                        <div className="flex items-start gap-1" data-testid="story-composer-thing">
                          {/* What it is, not a way out of the form. */}
                          <div className="min-w-0 flex-1" inert>
                            <LinkCard url={shared} />
                          </div>
                          <button
                            type="button"
                            aria-label={t("create.removeThing")}
                            onClick={() => setShared(undefined)}
                            className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3 hover:text-ink"
                          >
                            <X className="size-5" />
                          </button>
                        </div>
                      )}
                      <Caption
                        value={captions[key] ?? ""}
                        onChange={(caption) =>
                          form.setFieldValue("captions", { ...captions, [key]: caption })
                        }
                      />
                    </div>
                  </div>
                )}
              </Sortable>
              {uploads.canAdd && (
                <button
                  type="button"
                  onClick={picker.open}
                  className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-sm font-black text-ink-soft hover:border-ink-faint hover:text-ink"
                >
                  <ImagePlus className="size-4" />
                  {t("create.addMore", { count: MAX_ITEMS - items.length })}
                </button>
              )}
            </>
          )}

          <UnsentChoices changed={uploads.uploads.length > 0} />
          <form.AppField name="title" validators={{ onChange: storyTitleRule }}>
            {(field) => (
              <field.TextField
                className="mt-4"
                namespace="stories"
                live
                label={t("create.titleLabel")}
                placeholder={t("create.titlePlaceholder")}
                hint={`${charCount(title.trim())}/${STORY_TITLE_MAX}`}
              />
            )}
          </form.AppField>

          <div className="mt-4">
            <AudienceField
              offer={STORY_FOR}
              value={audience}
              onChange={(next) => form.setFieldValue("audience", next)}
              people={
                <PeoplePicker
                  picked={chosen}
                  onChange={(people) => form.setFieldValue("chosen", people)}
                  limit={MAX_AUDIENCE}
                  className="mx-0 max-h-56 overflow-y-auto"
                />
              }
            />
            {shared && (
              <p className="mt-1.5 px-1 text-xs text-ink-soft" data-testid="story-thing-audience">
                {t("create.thingAudience")}
              </p>
            )}
          </div>
          <form.AppField name="adultsOnly">
            {(field) => (
              <field.Control>
                {(adultsOnly: boolean, change) => (
                  <AdultsOnlySwitch checked={adultsOnly} onChange={change} className="mt-4" />
                )}
              </field.Control>
            )}
          </form.AppField>
          <OnTheMapSwitch place={map} />
        </div>
      </FormDialog>
    </form.AppForm>
  );
}

/** A word for one picture, as high as what is in it. */
function Caption({ value, onChange }: { value: string; onChange(caption: string): void }) {
  const { t } = useTranslation("stories");
  const field = useRef<HTMLTextAreaElement>(null);
  useGrowing(field, value, CAPTION_TALLEST);
  return (
    <div className="flex rounded-control border-2 border-line bg-surface focus-within:border-brand">
      <textarea
        ref={field}
        rows={1}
        value={value}
        maxLength={STORY_CAPTION_MAX}
        placeholder={t("create.caption")}
        aria-label={t("create.caption")}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-10 w-full min-w-0 resize-none bg-transparent px-3 py-2 text-[15px] leading-6 outline-none placeholder:text-ink-faint"
      />
    </div>
  );
}
