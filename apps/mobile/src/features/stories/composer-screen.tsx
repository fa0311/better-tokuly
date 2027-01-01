import { useStore } from "@tanstack/react-form";
import { common, maxItems, media, notes } from "@tokuly/api";
import { STORY_FOR } from "@tokuly/core/audience";
import { durationLimit } from "@tokuly/core/errors";
import { MEDIA_ANSWERS } from "@tokuly/core/media/answers";
import { charCount } from "@tokuly/core/notes";
import { STORY_CAPTION_MAX, STORY_TITLE_MAX, storyTitleRule } from "@tokuly/core/notes/rules";
import { clock } from "@tokuly/core/shorts";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Camera, Images, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AudienceField } from "#/components/audience-field";
import { Button } from "#/components/button";
import { useAppForm, useSubmitting } from "#/components/form";
import { KeyboardAwareScrollView } from "#/components/keyboard";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Section } from "#/components/page";
import { PeoplePicker } from "#/components/people-picker";
import { SafeAreaView } from "#/components/safe-area";
import { TextInput } from "#/components/sheet-text";
import { Sortable, SortableGrip } from "#/components/sortable";
import { toast } from "#/components/toast";
import { LinkCard } from "#/features/engagement/link-card";
import { useAddMedia } from "#/features/media/add-media";
import { useRecordingLimit } from "#/features/media/limits";
import { type LocalMedia, submitPost } from "#/features/media/posts";
import { VideoStill } from "#/features/media/video-still";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { type Shared, useHanded } from "#/features/share/shared";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

const MAX_ITEMS = maxItems(notes.CreateStoryRequestSchema, "items") ?? Infinity;
/** As many close friends as a story may name. */
const MAX_AUDIENCE = 150;

interface Item {
  /** Which one it is while the list is reordered. */
  key: string;
  /** A photo or video, or the address of a thing. */
  content: { media: LocalMedia } | { thingUrl: string };
  caption: string;
}

let itemsMade = 0;

const newItem = (content: Item["content"]): Item => ({
  key: `item-${++itemsMade}`,
  content,
  caption: "",
});

/** The pictures and videos among what the share chooser handed over, as if picked. */
const picturesOf = (handed: Shared | null): LocalMedia[] =>
  (handed?.files ?? []).flatMap((file) =>
    file.kind === "image" || file.kind === "video"
      ? [{ uri: file.uri, kind: file.kind, name: file.name, contentType: file.contentType }]
      : [],
  );

/**
 * Leaving a story (記憶): up to ten photos and videos from the library or
 * the camera, and the thing that was shared here (`/stories/new?thing=`), a title and a word for each, shown to every friend or only to
 * the close friends picked for it. It goes up in the background: the tray
 * shows how it is doing.
 */
export function StoryComposerScreen({ thing }: { thing?: string }) {
  const { t } = useTranslation("stories");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const limit = useRecordingLimit(media.AssetPurpose.STORY);
  // What the share chooser handed to a new story is in it from the first frame on.
  const [items, setItems] = useState<Item[]>(() =>
    thing
      ? [newItem({ thingUrl: thing })]
      : picturesOf(useHanded.getState().waiting("story"))
          .slice(0, MAX_ITEMS)
          .map((media) => newItem({ media })),
  );
  // It is this story's now, and what of it a story does not take is said.
  useEffect(() => {
    const handed = useHanded.getState().take("story");
    if (!handed) return;
    const media = picturesOf(handed);
    if (media.length < handed.files.length) say(MEDIA_ANSWERS, "add.wrongKind");
    if (media.length > MAX_ITEMS) say(MEDIA_ANSWERS, "add.tooMany", { count: MAX_ITEMS });
  }, []);
  const [audience, setAudience] = useState<common.Visibility>(common.Visibility.FRIENDS);
  const [picked, setPicked] = useState<common.UserSummary[]>([]);
  const [adultsOnly, setAdultsOnly] = useState(false);
  const map = useOnTheMap();
  const form = useAppForm({
    defaultValues: { title: "" },
    onSubmit: ({ value }) => post(value.title.trim()),
  });
  const { submitting: busy } = useSubmitting(form);
  const title = useStore(form.store, (state) => state.values.title);
  // A thing that was shared here is still where it was: by itself it is nothing to lose.
  const guard = useUnsavedGuard(
    title !== "" ||
      picked.length > 0 ||
      items.some(({ content, caption }) => "media" in content || caption !== ""),
  );

  // The camera, the library, the editor and the trimmer (a video over the limit is cut first).
  const adder = useAddMedia({
    rules: { kinds: ["image", "video"], max: MAX_ITEMS - items.length, maxVideoSeconds: limit },
    onAdd: (added) =>
      setItems((held) =>
        [...held, ...added.map((media) => newItem({ media }))].slice(0, MAX_ITEMS),
      ),
  });

  const post = async (title: string) => {
    try {
      await submitPost(
        {
          kind: "story",
          story: {
            title,
            items: items.map(({ content, caption }) => ({
              caption: caption.trim(),
              ...("thingUrl" in content && content),
            })),
            visibility: audience,
            chosenUserIds: picked.map(({ id }) => id),
            adultsOnly,
            onMap: map.onMap,
          },
        },
        items.flatMap(({ content }) => ("media" in content ? [content.media] : [])),
      );
      guard.leave(() => router.back());
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "stories" }));
    }
  };

  const forChosen = audience === common.Visibility.CHOSEN;
  const canPost = items.length > 0 && (!forChosen || picked.length > 0);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="story-composer">
      <KeyboardAwareScrollView contentContainerClassName="gap-4 px-4 pt-4 pb-12">
        <Text className="text-sm text-ink-soft">{t("create.lead")}</Text>
        <View className="flex-row gap-3">
          <Button
            testID="story-pick"
            variant="secondary"
            icon={<Images color={colors.ink} size={18} />}
            disabled={items.length >= MAX_ITEMS}
            onPress={adder.openLibrary}
          >
            {items.length
              ? t("create.addMore", { count: MAX_ITEMS - items.length })
              : t("create.pick")}
          </Button>
          <Button
            testID="story-camera"
            variant="secondary"
            icon={<Camera color={colors.ink} size={18} />}
            disabled={items.length >= MAX_ITEMS}
            onPress={adder.openCamera}
          >
            {tm("chat.camera")}
          </Button>
        </View>
        <Text className="text-xs text-ink-faint">
          {tm("stories.limits", { count: MAX_ITEMS, limit: durationLimit(i18n, limit) })}
        </Text>
        <Sortable
          testID="story-items"
          items={items}
          getKey={(item) => item.key}
          grab="handle"
          onReorder={setItems}
        >
          {(item, index) => (
            // Drawn by hand: a picture being composed, with the field of its caption beside it.
            <View className="flex-row items-center gap-2 rounded-card bg-surface py-2 pr-2">
              <SortableGrip label={t("create.move")} />
              {"media" in item.content && <Picked media={item.content.media} />}
              <View className="min-w-0 flex-1 gap-1">
                {"thingUrl" in item.content && (
                  // What it is, not a way out of the form.
                  <View testID="story-composer-thing" pointerEvents="none">
                    <LinkCard url={item.content.thingUrl} />
                  </View>
                )}
                <TextInput
                  testID={`story-caption-${index}`}
                  value={item.caption}
                  maxLength={STORY_CAPTION_MAX}
                  onChangeText={(caption) =>
                    setItems((held) =>
                      held.map((other) => (other.key === item.key ? { ...other, caption } : other)),
                    )
                  }
                  placeholder={t("create.caption")}
                  placeholderTextColor={colors["ink-faint"]}
                  className="min-h-11 rounded-control border-2 border-line px-3 py-2 text-base text-ink"
                  multiline
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  "thingUrl" in item.content ? t("create.removeThing") : tm("stories.remove")
                }
                onPress={() => setItems((held) => held.filter((other) => other.key !== item.key))}
                className="p-2"
              >
                <X color={colors["ink-soft"]} size={20} />
              </Pressable>
            </View>
          )}
        </Sortable>
        <form.AppField name="title" validators={{ onChange: storyTitleRule }}>
          {(field) => (
            <field.TextField
              live
              namespace="stories"
              testID="story-title"
              label={t("create.titleLabel")}
              placeholder={t("create.titlePlaceholder")}
              hint={`${charCount(title.trim())}/${STORY_TITLE_MAX}`}
            />
          )}
        </form.AppField>
        <View className="gap-2">
          <Section>
            <AudienceField<common.Visibility>
              testID="story-audience"
              offer={STORY_FOR}
              value={audience}
              onChange={setAudience}
              people={
                <PeoplePicker
                  testID="story-friend"
                  picked={picked}
                  onChange={setPicked}
                  limit={MAX_AUDIENCE}
                  className="h-56"
                />
              }
            />
          </Section>
          {items.some(({ content }) => "thingUrl" in content) && (
            <Text testID="story-thing-audience" className="px-1 text-xs text-ink-soft">
              {t("create.thingAudience")}
            </Text>
          )}
        </View>
        <AdultsOnlySwitch value={adultsOnly} onChange={setAdultsOnly} disabled={busy} />
        <OnTheMapSwitch place={map} disabled={busy} />
        <form.AppForm>
          <form.SubmitButton testID="story-post" block size="lg" disabled={!canPost}>
            {t("create.post")}
          </form.SubmitButton>
        </form.AppForm>
      </KeyboardAwareScrollView>
      {adder.node}
    </SafeAreaView>
  );
}

/** A picked photo as it is; of a video, its first picture and how long it is. */
function Picked({ media }: { media: LocalMedia }) {
  return (
    <View className="overflow-hidden rounded-xl bg-surface-3" style={{ width: 64, height: 96 }}>
      {media.kind === "image" ? (
        <Image source={media.uri} style={{ flex: 1 }} contentFit="cover" />
      ) : (
        <VideoStill uri={media.uri} />
      )}
      {media.kind === "video" && media.duration ? (
        <Text className="absolute top-1 right-1 rounded-full bg-black/60 px-1.5 text-xs font-bold text-white">
          {clock(media.duration)}
        </Text>
      ) : null}
    </View>
  );
}
