import { useMutation } from "@tanstack/react-query";
import { isWorking, lastCheerStillCounts, studiedSeconds, studyTime } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { router } from "expo-router";
import { DoorOpen } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { Held } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { NotRead, notRead, Spinner } from "#/components/page";
import { Section } from "#/components/row";
import { toast } from "#/components/toast";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { timerAt } from "./clock";
import { asAccount, NS, studyClient, useStudyingFriends } from "./data";
import { SubjectPill } from "./parts";

/**
 * Friends who are studying right now, as the server lets the caller see
 * them (a friend who hides their studying is not in the list), each with
 * the way into the room they study in and 「がんばれ！」.
 */
export function StudyingFriends() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const read = useStudyingFriends();
  const now = useNow(1_000);
  if (notRead(read))
    return (
      <NotRead
        query={read}
        namespace={NS}
        compact
        loading={
          <Held>
            <Spinner />
          </Held>
        }
      />
    );
  const friends = read.data;
  if (friends.length === 0)
    return (
      <Text
        testID="school-studying-empty"
        className="rounded-card bg-surface-2 px-4 py-5 text-center text-sm font-bold text-ink-soft"
      >
        {t("study.nobodyStudying")}
      </Text>
    );
  return (
    <Section testID="school-studying">
      {friends.map((friend) => {
        // As the room they are in counts them: by its timer.
        const view = timerAt(friend.timer, now);
        const working = isWorking(view);
        const name = nameOf({ user: friend.user });
        return (
          <UserRow
            key={friend.sessionId}
            user={friend.user}
            hideHandle
            note={
              <View className="flex-row flex-wrap items-center gap-1.5">
                <Chip tone={working ? "brand" : "sky"}>
                  {working ? t("study.studying") : t("study.resting")}
                </Chip>
                <SubjectPill subject={friend.subject} />
                <Text className="text-xs font-bold text-ink-soft">
                  {studyTime(studiedSeconds(friend, view), i18n.language)}
                </Text>
              </View>
            }
          >
            {friend.roomId ? (
              <IconButton
                testID={`studying-room-${friend.roomId}`}
                label={t("study.joinRoom", { title: friend.roomTitle })}
                icon={<DoorOpen size={20} color={colors.ink} />}
                onPress={() =>
                  router.push({ pathname: "/school/room", params: { roomId: friend.roomId } })
                }
              />
            ) : null}
            {friend.user && <CheerButton userId={friend.user.id} name={name} />}
          </UserRow>
        );
      })}
    </Section>
  );
}

/** Sends 「がんばれ！」 to a friend who is studying; one per friend every few minutes. */
export function CheerButton({ userId, name }: { userId: string; name: string }) {
  const { t } = useTranslation(NS);
  const [sent, setSent] = useState(false);
  const cheer = useMutation({
    mutationFn: () => asAccount(() => studyClient().cheerStudy({ userId })),
    onSuccess: (answer) => {
      if (!answer) return;
      setSent(true);
      say(SCHOOL_ANSWERS, "study.cheerSent", { name });
    },
    onError: (error) => {
      if (lastCheerStillCounts(error)) {
        setSent(true);
        say(SCHOOL_ANSWERS, "study.cheerTooSoon");
      } else toast.error(errorMessage(error, { namespace: NS }));
    },
  });
  return (
    <Button
      testID={sent ? `cheered-${userId}` : `cheer-${userId}`}
      size="sm"
      variant={sent ? "secondary" : "lime"}
      loading={cheer.isPending}
      disabled={sent}
      accessibilityLabel={t("study.cheerFor", { name })}
      onPress={() => cheer.mutate()}
      labels={[t("study.cheered_"), t("study.cheer")]}
    >
      {sent ? t("study.cheered_") : t("study.cheer")}
    </Button>
  );
}
