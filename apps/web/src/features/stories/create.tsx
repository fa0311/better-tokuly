import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { maxItems, media, notes } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { STORY_CAPTION_MAX, STORY_TITLE_MAX, storyTitleRule } from "@tokuly/core/notes/rules";
import { GripVertical, ImagePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { InlineFriendPicker } from "#/components/friend-picker";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Sortable } from "#/components/ui/sortable";
import { Tabs } from "#/components/ui/tabs";
import { useNextStep } from "#/features/engagement/next-step";
import { useAddMedia, videoLimitOf } from "#/features/media";
import { charCount, type Upload, UploadTile, useUploads } from "#/features/notes";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { takeShared } from "#/lib/shared-in";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { addStory, storyClient } from "./api";

const MAX_ITEMS = maxItems(notes.CreateStoryRequestSchema, "items") ?? Infinity;
/** A close-friends story can be shown to at most this many friends. */
const MAX_AUDIENCE = 150;

type Audience = "friends" | "close";

/**
 * Posts a story (記憶): 1–10 photos or videos in the order they will play,
 * each with an optional caption, under an optional title, for every friend
 * or for the friends picked here.
 */
export function CreateStoryDialog({ onClose }: { onClose(): void }) {
  const { t } = useTranslation("stories");
  const me = useMe();
  const queryClient = useQueryClient();
  const uploads = useUploads({ purpose: () => media.AssetPurpose.STORY, maxItems: MAX_ITEMS });
  const picker = useAddMedia({
    rules: {
      kinds: ["image", "video"],
      max: MAX_ITEMS - uploads.uploads.length,
      maxVideoSeconds: videoLimitOf(media.AssetPurpose.STORY),
    },
    onAdd: uploads.add,
    testId: "story-files",
  });
  // The pictures and videos another app shared, for a story made from the share page.
  useEffect(() => {
    const shared = takeShared("story");
    if (shared) picker.add(shared.files);
    // Once, when the dialog opens.
  }, []);
  const map = useOnTheMap();
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const next = useNextStep(AFTER.storyPosted);
  const form = useAppForm({
    defaultValues: {
      title: "",
      captions: {} as Record<string, string>,
      audience: "friends" as Audience,
      chosen: [] as string[],
      adultsOnly: false,
    },
    onSubmit: async ({ value, formApi }) => {
      const close = value.audience === "close";
      try {
        const { story } = await storyClient().createStory({
          title: value.title.trim(),
          items: uploads.uploads.map((upload) => ({
            assetId: upload.assetId ?? "",
            caption: (value.captions[upload.key] ?? "").trim(),
          })),
          audience: close ? notes.StoryAudience.CLOSE_FRIENDS : notes.StoryAudience.FRIENDS,
          audienceUserIds: close ? value.chosen : [],
          adultsOnly: value.adultsOnly,
          onMap: map.onMap,
          idempotencyKey,
        });
        if (story && me?.user) addStory(queryClient, story, me.user.id);
        toast.success(t("create.posted"), story && next({ post: { kind: "story", id: story.id } }));
        onClose();
      } catch (error) {
        showRefusal(formApi, error, { TITLE_TOO_LONG: "title" }, "stories");
      }
    },
  });
  const { title, captions, audience, chosen } = useStore(form.store, (state) => state.values);
  const ready =
    uploads.uploads.length > 0 && !uploads.busy && (audience === "friends" || chosen.length > 0);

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

          {uploads.uploads.length === 0 ? (
            <button
              type="button"
              onClick={picker.open}
              className="flex w-full flex-col items-center gap-2 rounded-card border-2 border-dashed border-line bg-surface-2 px-4 py-10 text-center hover:border-ink-faint"
            >
              <span className="grid size-14 place-items-center rounded-2xl border-2 border-ink bg-sun text-[#17122b]">
                <ImagePlus className="size-7" />
              </span>
              <span className="font-black">{t("create.pick")}</span>
              <span className="text-sm text-ink-soft">
                {t("create.pickHint", { count: MAX_ITEMS })}
              </span>
            </button>
          ) : (
            <>
              <Sortable<Upload>
                items={uploads.uploads}
                getKey={(upload) => upload.key}
                onReorder={uploads.reorder}
                className="flex flex-col gap-2"
              >
                {(upload, { grip }) => (
                  <div className="flex items-center gap-2 rounded-2xl bg-surface-2 p-2">
                    <button
                      type="button"
                      aria-label={t("create.move")}
                      className="grid h-16 w-6 shrink-0 place-items-center rounded-lg text-ink-faint hover:text-ink"
                      {...grip}
                    >
                      <GripVertical className="size-5" />
                    </button>
                    <UploadTile
                      upload={upload}
                      onRemove={() => uploads.remove(upload.key)}
                      className="size-16 shrink-0 rounded-xl"
                    />
                    <input
                      value={captions[upload.key] ?? ""}
                      maxLength={STORY_CAPTION_MAX}
                      placeholder={t("create.caption")}
                      aria-label={t("create.caption")}
                      onChange={(event) =>
                        form.setFieldValue("captions", {
                          ...captions,
                          [upload.key]: event.target.value,
                        })
                      }
                      className="h-11 min-w-0 flex-1 rounded-control border-2 border-line bg-surface px-3 text-[15px] outline-none placeholder:text-ink-faint focus:border-brand"
                    />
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
                  {t("create.addMore", { count: MAX_ITEMS - uploads.uploads.length })}
                </button>
              )}
            </>
          )}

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
            <p className="mb-1.5 px-1 text-sm font-bold text-ink-soft">{t("create.audience")}</p>
            <Tabs<Audience>
              value={audience}
              onChange={(next) => form.setFieldValue("audience", next)}
              items={[
                { value: "friends", label: t("create.everyFriend") },
                {
                  value: "close",
                  label:
                    chosen.length > 0
                      ? t("create.closeCount", { count: chosen.length })
                      : t("create.close"),
                },
              ]}
            />
            {audience === "close" && (
              <FriendPicker chosen={chosen} onChange={(ids) => form.setFieldValue("chosen", ids)} />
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

/** Ticks the friends a close-friends story is shown to. */
function FriendPicker({ chosen, onChange }: { chosen: string[]; onChange(ids: string[]): void }) {
  const { t } = useTranslation("stories");
  return (
    <div className="mt-2 rounded-2xl bg-surface-2 p-2">
      <InlineFriendPicker
        selected={chosen}
        onChange={onChange}
        search={t("create.searchFriends")}
        empty={t("create.noFriends")}
        limit={MAX_AUDIENCE}
        onFull={() => toast.error(t("create.audienceFull", { count: MAX_AUDIENCE }))}
        className="max-h-56 overflow-y-auto"
      />
    </div>
  );
}
