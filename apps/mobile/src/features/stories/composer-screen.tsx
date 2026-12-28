import { useQuery } from "@tanstack/react-query";
import { common, maxItems, media, notes } from "@tokuly/api";
import { durationLimit } from "@tokuly/core/errors";
import { friendQueries } from "@tokuly/core/friends";
import { clock } from "@tokuly/core/shorts";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Camera, Check, Images, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { KeyboardAwareScrollView } from "#/components/keyboard";
import { Sortable, SortableGrip } from "#/components/sortable";
import { toast } from "#/components/toast";
import { LinkCard } from "#/features/engagement/link-card";
import { friendClient } from "#/features/friends/data";
import { useAddMedia } from "#/features/media/add-media";
import { useRecordingLimit } from "#/features/media/limits";
import { type LocalMedia, submitPost } from "#/features/media/posts";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { useHanded } from "#/features/share/shared";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";

const MAX_ITEMS = maxItems(notes.CreateStoryRequestSchema, "items") ?? Infinity;
const MAX_TITLE = 140;
const MAX_CAPTION = 200;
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
  const [items, setItems] = useState<Item[]>(() =>
    thing ? [{ key: `item-${++itemsMade}`, content: { thingUrl: thing }, caption: "" }] : [],
  );
  // What the share chooser handed to a new story: its pictures and videos, as if picked.
  useEffect(() => {
    const handed = useHanded.getState().take("story");
    if (!handed) return;
    setItems(
      handed.files
        .flatMap((file) =>
          file.kind === "image" || file.kind === "video"
            ? [{ uri: file.uri, kind: file.kind, name: file.name, contentType: file.contentType }]
            : [],
        )
        .slice(0, MAX_ITEMS)
        .map((media) => ({ key: `item-${++itemsMade}`, content: { media }, caption: "" })),
    );
  }, []);
  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState<common.Visibility>(common.Visibility.FRIENDS);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [adultsOnly, setAdultsOnly] = useState(false);
  const map = useOnTheMap();
  const friends = useQuery({
    ...friendQueries.list(friendClient, ""),
    enabled: audience === common.Visibility.CHOSEN,
  });

  // The camera, the library, the editor and the trimmer (a video over the limit is cut first).
  const adder = useAddMedia({
    rules: { kinds: ["image", "video"], max: MAX_ITEMS - items.length, maxVideoSeconds: limit },
    onAdd: (added) =>
      setItems((held) =>
        [
          ...held,
          ...added.map((media) => ({
            key: `item-${++itemsMade}`,
            content: { media },
            caption: "",
          })),
        ].slice(0, MAX_ITEMS),
      ),
  });

  const post = async () => {
    setBusy(true);
    try {
      await submitPost(
        {
          kind: "story",
          story: {
            title: title.trim(),
            items: items.map(({ content, caption }) => ({
              caption: caption.trim(),
              ...("thingUrl" in content && content),
            })),
            visibility: audience,
            chosenUserIds: picked,
            adultsOnly,
            onMap: map.onMap,
          },
        },
        items.flatMap(({ content }) => ("media" in content ? [content.media] : [])),
      );
      router.back();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "stories" }));
    } finally {
      setBusy(false);
    }
  };

  const forChosen = audience === common.Visibility.CHOSEN;
  const canPost = items.length > 0 && (!forChosen || picked.length > 0) && !busy;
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
                  maxLength={MAX_CAPTION}
                  onChangeText={(caption) =>
                    setItems((held) =>
                      held.map((other) => (other.key === item.key ? { ...other, caption } : other)),
                    )
                  }
                  placeholder={t("create.caption")}
                  placeholderTextColor={colors["ink-faint"]}
                  className="text-base text-ink"
                  multiline
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={tm("stories.remove")}
                onPress={() => setItems((held) => held.filter((other) => other.key !== item.key))}
                className="p-2"
              >
                <Trash2 color={colors["ink-soft"]} size={20} />
              </Pressable>
            </View>
          )}
        </Sortable>
        <View className="gap-1">
          <Text className="px-1 text-xs font-black text-ink-soft">{t("create.titleLabel")}</Text>
          <TextInput
            testID="story-title"
            value={title}
            maxLength={MAX_TITLE}
            onChangeText={setTitle}
            placeholder={t("create.titlePlaceholder")}
            placeholderTextColor={colors["ink-faint"]}
            className="rounded-control bg-surface px-4 py-3 text-base text-ink"
          />
        </View>
        <View className="gap-2">
          <Text className="px-1 text-xs font-black text-ink-soft">{t("create.audience")}</Text>
          <View className="flex-row gap-2">
            {[
              {
                value: common.Visibility.FRIENDS,
                label: t("create.everyFriend"),
                id: "story-audience-friends",
              },
              {
                value: common.Visibility.CHOSEN,
                label: picked.length
                  ? t("create.chosenCount", { count: picked.length })
                  : t("create.chosen"),
                id: "story-audience-chosen",
              },
            ].map((option) => (
              <Pressable
                key={option.id}
                testID={option.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: audience === option.value }}
                onPress={() => setAudience(option.value)}
                className={`rounded-full px-4 py-2 ${audience === option.value ? "bg-ink" : "bg-surface"}`}
              >
                <Text
                  className={`font-black ${audience === option.value ? "text-surface" : "text-ink"}`}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
          {items.some(({ content }) => "thingUrl" in content) && (
            <Text testID="story-thing-audience" className="px-1 text-xs text-ink-soft">
              {t("create.thingAudience")}
            </Text>
          )}
          {forChosen && (
            <View className="overflow-hidden rounded-card bg-surface">
              {(friends.data?.friends ?? []).map((friend) => {
                const id = friend.user?.id ?? "";
                const on = picked.includes(id);
                return (
                  <UserRow
                    key={id}
                    user={friend.user}
                    size="sm"
                    choice="checkbox"
                    selected={on}
                    onPress={() =>
                      setPicked((held) =>
                        on
                          ? held.filter((other) => other !== id)
                          : held.length < MAX_AUDIENCE
                            ? [...held, id]
                            : held,
                      )
                    }
                  >
                    {on && <Check color={colors.brand} size={20} />}
                  </UserRow>
                );
              })}
              {friends.data?.friends.length === 0 && (
                <Text className="px-4 py-3 text-sm text-ink-soft">{t("create.noFriends")}</Text>
              )}
            </View>
          )}
        </View>
        <AdultsOnlySwitch value={adultsOnly} onChange={setAdultsOnly} disabled={busy} />
        <OnTheMapSwitch place={map} disabled={busy} />
        <Button
          testID="story-post"
          block
          size="lg"
          loading={busy}
          disabled={!canPost}
          onPress={() => void post()}
        >
          {t("create.post")}
        </Button>
      </KeyboardAwareScrollView>
      {adder.node}
    </SafeAreaView>
  );
}

/** A picked photo as it is; of a video, how long it is. */
function Picked({ media }: { media: LocalMedia }) {
  if (media.kind === "image")
    return (
      <Image
        source={media.uri}
        style={{ width: 64, height: 96, borderRadius: 12 }}
        contentFit="cover"
      />
    );
  return (
    <View
      className="items-center justify-center rounded-xl bg-surface-3"
      style={{ width: 64, height: 96 }}
    >
      <Text className="text-2xl">🎬</Text>
      {media.duration ? (
        <Text className="text-xs font-bold text-ink-soft">{clock(media.duration)}</Text>
      ) : null}
    </View>
  );
}
