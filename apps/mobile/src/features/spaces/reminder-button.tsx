import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { answerSpace } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { Bell, BellRing } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { useWrite } from "#/features/session/use-write";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

/** Asks to be told when a planned room starts, or no longer (the web's `ReminderButton`). */
export function ReminderButton({ space, large }: { space: spaces.Space; large?: boolean }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const reminded = Boolean(space.viewer?.reminderSet);
  const remind = useWrite({
    scope: `spaces:reminder:${space.id}`,
    namespace: "spaces",
    once: true,
    send: (account, on: boolean) =>
      answerSpace(
        queryClient,
        space.id,
        account.api.service(spaces.SpaceService).setReminder({ spaceId: space.id, remind: on }),
      ),
    done: (_answer, on) => {
      say(SPACES_ANSWERS, on ? "toast.reminderOn" : "toast.reminderOff");
    },
  });
  return (
    <Button
      testID="space-remind"
      size={large ? "lg" : "sm"}
      block={large}
      variant={reminded ? "secondary" : "primary"}
      loading={remind.isPending}
      icon={
        reminded ? (
          <BellRing size={large ? 18 : 16} color={colors.ink} />
        ) : (
          <Bell size={large ? 18 : 16} color={colors["on-brand"]} />
        )
      }
      onPress={() => remind.write(!reminded)}
    >
      {t(reminded ? "reminder.on" : "reminder.off")}
    </Button>
  );
}
