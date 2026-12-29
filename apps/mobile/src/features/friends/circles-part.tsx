import { useMutation, useQueryClient } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { router } from "expo-router";
import { Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { NotRead, notRead, Row, Spinner } from "#/components/page";
import { Sortable, SortableGrip } from "#/components/sortable";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { CircleEditor } from "./circle-editor";
import { CircleBadge, useCircleName, useCircles } from "./circles";

const NS = { namespace: "circles" };

const openCircle = (circle: social.Circle) =>
  router.push({ pathname: "/circles/[id]", params: { id: circle.id } });

/** A part of the page of groups. The button that makes a new group is the page's. */
export interface GroupPartProps {
  creating: boolean;
  onCreating(creating: boolean): void;
}

/**
 * The circles of the page of groups, as the web's: 親しいともだち first, then the viewer's own
 * lists, dragged into a new order (by their grip), opened, deleted.
 */
export function CirclesPart({ creating, onCreating: setCreating }: GroupPartProps) {
  const { t } = useTranslation("circles");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const circles = useCircles();
  const nameOf = useCircleName();

  const closeFriends = circles.data?.find(isCloseFriends);
  const custom = circles.data?.filter((circle) => !isCloseFriends(circle)) ?? [];

  const reorder = useMutation({
    mutationFn: (next: social.Circle[]) =>
      asAccount((account) =>
        account.api
          .service(social.CircleService)
          .reorderCircles({ circleIds: next.map((circle) => circle.id) }),
      ),
    // The new order shows at once; a refusal reads the server's again.
    onMutate: (next) =>
      queryClient.setQueryData<social.Circle[]>(circleKeys.list, (data) =>
        data ? [...data.filter(isCloseFriends), ...next] : data,
      ),
    onSuccess: (response) => {
      if (response) queryClient.setQueryData(circleKeys.list, response.circles);
    },
    onError: (error) => {
      toast.error(errorMessage(error, NS));
      return queryClient.invalidateQueries({ queryKey: circleKeys.list });
    },
  });

  const remove = useMutation({
    mutationFn: (circle: social.Circle) =>
      asAccount((account) =>
        account.api.service(social.CircleService).deleteCircle({ circleId: circle.id }),
      ),
    onSuccess: (response, circle) => {
      if (response === undefined) return;
      say(FRIENDS_ANSWERS, "circles:toast.deleted", { name: circle.name });
      return queryClient.invalidateQueries({ queryKey: circleKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
  });

  const askDelete = (circle: social.Circle) =>
    void confirm({
      title: t("deleteConfirm.title", { name: circle.name }),
      description: t("deleteConfirm.body"),
      confirmLabel: t("deleteConfirm.confirm"),
      danger: true,
      onConfirm: () => remove.mutate(circle),
    });

  return (
    <>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("lead")}</Text>
      {notRead(circles) ? (
        <NotRead query={circles} loading={<Spinner />} namespace={NS.namespace} />
      ) : (
        <>
          {closeFriends && (
            <Row
              card
              testID="circle-close-friends"
              onPress={() => openCircle(closeFriends)}
              leading={<CircleBadge circle={closeFriends} />}
              title={t("closeFriends")}
              note={t("members", { count: closeFriends.memberCount })}
            />
          )}
          <Text className="px-1 pt-2 text-xs font-black text-ink-soft">{t("custom")}</Text>
          {custom.length === 0 ? (
            <Nothing of="circles" runs={{ circle: () => setCreating(true) }} />
          ) : (
            <Sortable<social.Circle>
              testID="circles-list"
              items={custom}
              getKey={(circle) => circle.id}
              grab="handle"
              gap={6}
              disabled={reorder.isPending}
              onReorder={(next) => reorder.mutate(next)}
            >
              {(circle) => (
                <View
                  testID={`circle-row-${circle.id}`}
                  className="flex-row items-center rounded-card bg-surface pl-2"
                  style={sticker(colors, "sm")}
                >
                  <SortableGrip label={t("move", { name: circle.name })} />
                  <View className="min-w-0 flex-1">
                    <Row
                      testID={`circle-open-${circle.id}`}
                      onPress={() => openCircle(circle)}
                      leading={<CircleBadge circle={circle} />}
                      title={nameOf(circle)}
                      note={t("members", { count: circle.memberCount })}
                    >
                      <IconButton
                        testID={`circle-delete-${circle.id}`}
                        label={t("delete", { name: circle.name })}
                        icon={<Trash2 size={18} color={colors.danger} />}
                        onPress={() => askDelete(circle)}
                      />
                    </Row>
                  </View>
                </View>
              )}
            </Sortable>
          )}
        </>
      )}
      <CircleEditor visible={creating} onClose={() => setCreating(false)} onSaved={openCircle} />
    </>
  );
}
