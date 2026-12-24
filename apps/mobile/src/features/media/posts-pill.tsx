import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { useSessionStore } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useTakesLong } from "#/lib/withheld";
import { discardPost, type Post, retryPost, usePostsOf } from "./posts";

const LABEL = {
  story: "posts.story",
  short: "posts.short",
  video: "posts.video",
  videoFile: "posts.videoFile",
} as const;

/** Stopped with a reason the person has to answer (try again, or give it up). */
const isStuck = (post: Post) => post.status === "failed" || post.status === "interrupted";

function useLine(): (post: Post, long?: "long" | "leave") => string {
  const { t } = useTranslation(["mobile", "media"]);
  return (post, long) =>
    isStuck(post)
      ? (post.error ?? t("posts.interrupted"))
      : post.status === "paused"
        ? t("posts.paused")
        : post.status === "uploading" && post.checking
          ? t(long ? `media:check.${long}` : "media:check.short")
          : post.status === "uploading"
            ? t("posts.uploading", { percent: Math.round(post.progress * 100) })
            : t("posts.posting");
}

function Progress({ post }: { post: Post }) {
  return (
    <View className="h-1.5 overflow-hidden rounded-full bg-surface-3">
      <View
        className={`h-full ${isStuck(post) ? "bg-danger" : "bg-brand"}`}
        style={{ width: `${Math.round(post.progress * 100)}%` }}
      />
    </View>
  );
}

/** One post in the sheet: all of its line, and what can be done about it. */
function Row({ post, onLeave }: { post: Post; onLeave(): void }) {
  const { t } = useTranslation(["mobile", "video"]);
  const long = useTakesLong(post.checking === true);
  const line = useLine()(post, long ? "leave" : undefined);
  const stuck = isStuck(post);
  return (
    <View testID={`post-${post.status}`} className="gap-2 px-4 py-3">
      <Text className="font-black text-ink">{t(LABEL[post.kind])}</Text>
      <Text
        accessibilityRole={stuck ? "alert" : undefined}
        className={`text-sm ${stuck ? "font-bold text-danger" : "text-ink-soft"}`}
      >
        {line}
      </Text>
      <Progress post={post} />
      <View className="flex-row justify-end gap-4">
        {stuck && (
          <Pressable
            accessibilityRole="button"
            testID="post-retry"
            onPress={() => retryPost(post.id)}
            className="min-h-[44px] justify-center px-2"
          >
            <Text className="font-black text-brand">{t("posts.retry")}</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          testID="post-discard"
          onPress={() =>
            void discardPost(post.id).catch((error: unknown) => toast.error(errorMessage(error)))
          }
          className="min-h-[44px] justify-center px-2"
        >
          <Text className="font-black text-ink-soft">{t("posts.discard")}</Text>
        </Pressable>
        {post.kind === "video" && (
          <Pressable
            accessibilityRole="button"
            testID="post-open"
            onPress={() => {
              onLeave();
              router.push({ pathname: "/studio/upload", params: { post: post.id } });
            }}
            className="min-h-[44px] justify-center px-2"
          >
            <Text className="font-black text-brand">{t("video:studio.upload.see")}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

/**
 * The account's posts on their way, over the foot of the screen: how far, a pause for another
 * account, or that one is stuck; tapped, a sheet says all of it and offers to try again or give up.
 * It lies over the page and takes no room from it, so nothing moves when a post starts or ends. One
 * that is up says so in a toast (`background.tsx`) and leaves by itself. Goes last in the screen's
 * own box (`flex-1`).
 */
export function PostsPill({
  kind,
  match,
  aboveButton = false,
}: {
  kind: Post["kind"];
  /** Only the posts it holds true for (one video's new file). */
  match?: (post: Post) => boolean;
  /** The screen has a button floating in its corner: the pill lies above it. */
  aboveButton?: boolean;
}) {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const lineOf = useLine();
  const [open, setOpen] = useState(false);
  const sessionId = useSessionStore((s) =>
    s.state.status === "signedIn" ? s.state.sessionId : undefined,
  );
  const posts = usePostsOf(sessionId).filter(
    (post) => post.kind === kind && post.status !== "done" && (!match || match(post)),
  );
  // The one that needs an answer comes first.
  const shown = posts.find(isStuck) ?? posts[0];
  const more = posts.length - 1;
  const long = useTakesLong(shown?.checking === true);
  const line = shown && lineOf(shown, long ? "long" : undefined);
  return (
    <>
      {shown && (
        <View
          pointerEvents="box-none"
          className="items-center px-4"
          style={{ position: "absolute", left: 0, right: 0, bottom: aboveButton ? 88 : 12 }}
        >
          <Pressable
            testID={`posts-pill-${isStuck(shown) ? "stuck" : "going"}`}
            accessibilityRole="button"
            accessibilityLabel={`${t(LABEL[shown.kind])} ${line}`}
            onPress={() => setOpen(true)}
            className="w-full max-w-sm gap-1.5 rounded-card border-2 bg-surface px-4 py-2.5"
            style={{ borderColor: isStuck(shown) ? colors.danger : colors.ink, elevation: 4 }}
          >
            <View className="flex-row items-center gap-2">
              <Text className="font-black text-ink">{t(LABEL[shown.kind])}</Text>
              <Text
                numberOfLines={1}
                className={`flex-1 text-sm ${isStuck(shown) ? "font-bold text-danger" : "text-ink-soft"}`}
              >
                {line}
              </Text>
              {more > 0 && <Text className="text-sm font-black text-ink-soft">+{more}</Text>}
            </View>
            <Progress post={shown} />
          </Pressable>
        </View>
      )}
      <Sheet visible={open && posts.length > 0} onClose={() => setOpen(false)} testID="posts-sheet">
        {posts.map((post) => (
          <Row key={post.id} post={post} onLeave={() => setOpen(false)} />
        ))}
      </Sheet>
    </>
  );
}
