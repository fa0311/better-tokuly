import { useMutation, useQueryClient } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import { router, Stack } from "expo-router";
import { ChevronRight, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { Sortable, SortableGrip } from "#/components/sortable";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { CircleEditor } from "./circle-editor";
import { CircleBadge, useCircleName, useCircles } from "./circles";

const NS = { namespace: "circles" };

const openCircle = (circle: social.Circle) =>
  router.push({ pathname: "/circles/[id]", params: { id: circle.id } });

/**
 * `/circles`, as the web's: 親しいともだち first, then the viewer's own lists, dragged into a new
 * order (by their grip), opened, deleted; 新規 makes one.
 */
export function CirclesScreen() {
  const { t } = useTranslation("circles");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const circles = useCircles();
  const nameOf = useCircleName();
  const [creating, setCreating] = useState(false);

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
      toast.success(t("toast.deleted", { name: circle.name }));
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
    <Page testID="circles-screen" refresh={() => circles.refetch()}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton
              testID="circles-create"
              look="bar"
              label={t("create")}
              icon={<Plus size={24} color={colors.ink} />}
              onPress={() => setCreating(true)}
            />
          ),
        }}
      />
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("lead")}</Text>
      {circles.isPending ? (
        <Spinner />
      ) : circles.isLoadingError ? (
        <LoadFailed
          error={circles.error}
          namespace={NS.namespace}
          retry={() => void circles.refetch()}
        />
      ) : (
        <>
          {closeFriends && (
            <Pressable
              testID="circle-close-friends"
              accessibilityRole="button"
              onPress={() => openCircle(closeFriends)}
              className="flex-row items-center gap-3 rounded-card bg-surface p-3 active:bg-surface-2"
            >
              <CircleBadge circle={closeFriends} />
              <View className="min-w-0 flex-1">
                <Text className="font-black text-ink">{t("closeFriends")}</Text>
                <Text className="text-sm text-ink-soft">
                  {t("members", { count: closeFriends.memberCount })}
                </Text>
              </View>
              <ChevronRight size={20} color={colors["ink-faint"]} />
            </Pressable>
          )}
          <Text className="px-1 pt-2 text-xs font-black text-ink-soft">{t("custom")}</Text>
          {custom.length === 0 ? (
            <EmptyState
              emoji="🫶"
              title={t("empty.title")}
              body={t("empty.body")}
              action={
                <Button
                  testID="circles-first"
                  icon={<Plus size={16} color={colors["on-brand"]} />}
                  onPress={() => setCreating(true)}
                >
                  {t("create")}
                </Button>
              }
            />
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
                  className="flex-row items-center gap-2 rounded-2xl bg-surface p-2"
                >
                  <SortableGrip label={t("move", { name: circle.name })} />
                  <Pressable
                    testID={`circle-open-${circle.id}`}
                    accessibilityRole="button"
                    onPress={() => openCircle(circle)}
                    className="min-w-0 flex-1 flex-row items-center gap-3"
                  >
                    <CircleBadge circle={circle} />
                    <View className="min-w-0 flex-1">
                      <Text numberOfLines={1} className="font-black text-ink">
                        {nameOf(circle)}
                      </Text>
                      <Text className="text-sm text-ink-soft">
                        {t("members", { count: circle.memberCount })}
                      </Text>
                    </View>
                  </Pressable>
                  <IconButton
                    testID={`circle-delete-${circle.id}`}
                    label={t("delete", { name: circle.name })}
                    icon={<Trash2 size={18} color={colors.danger} />}
                    onPress={() => askDelete(circle)}
                  />
                </View>
              )}
            </Sortable>
          )}
        </>
      )}
      <CircleEditor visible={creating} onClose={() => setCreating(false)} onSaved={openCircle} />
    </Page>
  );
}
