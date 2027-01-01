import { normalizeHashtag } from "@tokuly/core/notes";
import { router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState } from "#/components/page";
import { useCreateSubject } from "#/features/create/store";
import { composeHref } from "./compose-href";
import { useTimeline } from "./data";
import { RefreshInHeader } from "./refresh-button";
import { Timeline, type TimelineHandle } from "./timeline";

/** A hashtag's notes, newest first, with a way to write one with the tag. */
export function TagScreen({ tag: raw }: { tag: string }) {
  const { t } = useTranslation("notes");
  const tag = normalizeHashtag(raw);
  if (!tag) return <EmptyState emoji="🤔" title={t("tag.invalid")} body={t("tag.invalidBody")} />;
  return <TagTimeline tag={tag} />;
}

function TagTimeline({ tag }: { tag: string }) {
  const { t } = useTranslation("notes");
  useCreateSubject(() => ({ note: { text: `#${tag} ` } }));
  const timeline = useRef<TimelineHandle>(null);
  const source = { kind: "hashtag", tag } as const;
  // The same query as the timeline's: its first page says how many notes carry the tag.
  const read = useTimeline(source).data?.pages[0];
  const count = Number(read?.hashtag?.noteCount ?? 0n);
  return (
    <View className="flex-1 bg-bg" testID="tag-screen">
      <RefreshInHeader refresh={() => timeline.current?.refresh()} />
      <Timeline
        ref={timeline}
        source={source}
        empty={
          <EmptyState
            emoji="🏷️"
            title={t("tag.empty", { tag })}
            body={t("tag.emptyBody")}
            action={
              <Button onPress={() => router.push(composeHref({ text: `#${tag} ` }))}>
                {t("tag.first")}
              </Button>
            }
          />
        }
        header={
          // Drawn by hand: the tag the screen is about, large.
          <View className="flex-row items-center gap-3 px-4 py-3">
            <View className="flex-1">
              <Text className="text-xl font-black text-ink">#{tag}</Text>
              <Text className="text-xs text-ink-soft">
                {read ? t("tag.count", { count }) : " "}
              </Text>
            </View>
          </View>
        }
      />
    </View>
  );
}
