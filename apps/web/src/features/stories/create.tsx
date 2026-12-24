import { useMutation, useQueryClient } from "@tanstack/react-query";
import { maxItems, media, notes } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { GripVertical, ImagePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { InlineFriendPicker } from "#/components/friend-picker";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { Sortable } from "#/components/ui/sortable";
import { Tabs } from "#/components/ui/tabs";
import { useNextStep } from "#/features/engagement/next-step";
import { useAddMedia, videoLimitOf } from "#/features/media";
import { charCount, type Upload, UploadTile, useUploads } from "#/features/notes";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { takeShared } from "#/lib/shared-in";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { addStory, storyClient } from "./api";

const TITLE_MAX = 140;
const CAPTION_MAX = 200;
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
  const [title, setTitle] = useState("");
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [audience, setAudience] = useState<Audience>("friends");
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const map = useOnTheMap();
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const next = useNextStep(AFTER.storyPosted);
  const post = useMutation({
    mutationFn: () =>
      storyClient().createStory({
        title: title.trim(),
        items: uploads.uploads.map((upload) => ({
          assetId: upload.assetId ?? "",
          caption: (captions[upload.key] ?? "").trim(),
        })),
        audience:
          audience === "close" ? notes.StoryAudience.CLOSE_FRIENDS : notes.StoryAudience.FRIENDS,
        audienceUserIds: audience === "close" ? [...chosen] : [],
        onMap: map.onMap,
        idempotencyKey,
      }),
    onSuccess: (response) => {
      if (response.story && me?.user) addStory(queryClient, response.story, me.user.id);
      toast.success(
        t("create.posted"),
        response.story && next({ post: { kind: "story", id: response.story.id } }),
      );
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "stories" })),
  });

  const titleLength = charCount(title.trim());
  const ready =
    uploads.uploads.length > 0 &&
    !uploads.busy &&
    titleLength <= TITLE_MAX &&
    (audience === "friends" || chosen.size > 0);

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !post.isPending && onClose()}
      title={t("create.title")}
      description={t("create.lead")}
      className="sm:w-[min(34rem,calc(100vw-2rem))]"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={post.isPending}>
            {t("create.cancel")}
          </Button>
          <Button
            variant="lime"
            disabled={!ready}
            loading={post.isPending}
            onClick={() => post.mutate()}
          >
            {t("create.post")}
          </Button>
        </>
      }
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
                    maxLength={CAPTION_MAX}
                    placeholder={t("create.caption")}
                    aria-label={t("create.caption")}
                    onChange={(event) =>
                      setCaptions({ ...captions, [upload.key]: event.target.value })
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

        <label className="mt-4 block">
          <span className="flex items-baseline justify-between px-1 text-sm font-bold text-ink-soft">
            {t("create.titleLabel")}
            <span
              className={cn(
                "text-xs tabular-nums",
                titleLength > TITLE_MAX ? "text-danger" : "text-ink-faint",
              )}
            >
              {titleLength}/{TITLE_MAX}
            </span>
          </span>
          <input
            value={title}
            placeholder={t("create.titlePlaceholder")}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1.5 h-12 w-full rounded-control border-2 border-line bg-surface px-4 text-[15px] outline-none placeholder:text-ink-faint focus:border-brand"
          />
        </label>

        <div className="mt-4">
          <p className="mb-1.5 px-1 text-sm font-bold text-ink-soft">{t("create.audience")}</p>
          <Tabs<Audience>
            value={audience}
            onChange={setAudience}
            items={[
              { value: "friends", label: t("create.everyFriend") },
              {
                value: "close",
                label:
                  chosen.size > 0
                    ? t("create.closeCount", { count: chosen.size })
                    : t("create.close"),
              },
            ]}
          />
          {audience === "close" && <FriendPicker chosen={chosen} onChange={setChosen} />}
        </div>
        <OnTheMapSwitch place={map} className="mt-4" />
      </div>
    </Dialog>
  );
}

/** Ticks the friends a close-friends story is shown to. */
function FriendPicker({
  chosen,
  onChange,
}: {
  chosen: ReadonlySet<string>;
  onChange(next: ReadonlySet<string>): void;
}) {
  const { t } = useTranslation("stories");
  return (
    <div className="mt-2 rounded-2xl bg-surface-2 p-2">
      <InlineFriendPicker
        selected={[...chosen]}
        onChange={(ids) => onChange(new Set(ids))}
        search={t("create.searchFriends")}
        empty={t("create.noFriends")}
        limit={MAX_AUDIENCE}
        onFull={() => toast.error(t("create.audienceFull", { count: MAX_AUDIENCE }))}
        className="max-h-56 overflow-y-auto"
      />
    </div>
  );
}
