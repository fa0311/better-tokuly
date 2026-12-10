import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import { storyKeys } from "@tokuly/core/stories";
import { router } from "expo-router";
import { Pencil, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { Sortable, SortableGrip } from "#/components/sortable";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useHighlights } from "./data";
import { HighlightFace, useDeleteHighlight } from "./highlights";

/**
 * The viewer's highlights as a list to drag into a new order, each with edit and delete, as the
 * web's "ハイライトを編集" dialog.
 */
export function HighlightsScreen() {
  const { t } = useTranslation("stories");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const userId = useMe()?.user?.id ?? "";
  const highlights = useHighlights(userId);
  const deleteHighlight = useDeleteHighlight();

  const reorder = useMutation({
    mutationFn: (next: notes.Highlight[]) =>
      asAccount((account) =>
        account.api
          .service(notes.StoryService)
          .reorderHighlights({ highlightIds: next.map((highlight) => highlight.id) }),
      ),
    // The new order shows at once; a refusal reads the server's again.
    onMutate: (next) => {
      queryClient.setQueryData(storyKeys.highlights(userId), next);
    },
    onError: (error) => {
      void queryClient.invalidateQueries({ queryKey: storyKeys.highlights(userId) });
      toast.error(errorMessage(error, { namespace: "stories" }));
    },
  });

  const create = () => router.push("/stories/highlights/edit");
  const list = highlights.data ?? [];
  return (
    <Page testID="highlights-screen" refresh={() => highlights.refetch()}>
      {highlights.isPending ? (
        <Spinner />
      ) : highlights.isLoadingError ? (
        <LoadFailed
          error={highlights.error}
          namespace="stories"
          retry={() => void highlights.refetch()}
        />
      ) : list.length === 0 ? (
        <EmptyState
          emoji="✨"
          title={t("highlights.title")}
          body={t("highlights.lead")}
          action={
            <Button testID="highlights-first" onPress={create}>
              {t("highlights.createTitle")}
            </Button>
          }
        />
      ) : (
        <>
          <Text className="text-sm leading-5 text-ink-soft">{t("highlights.manageLead")}</Text>
          <Sortable<notes.Highlight>
            testID="highlights-list"
            items={list}
            getKey={(highlight) => highlight.id}
            grab="handle"
            gap={6}
            onReorder={(next) => reorder.mutate(next)}
          >
            {(highlight) => (
              <View
                testID={`highlight-row-${highlight.id}`}
                className="flex-row items-center gap-2 rounded-2xl bg-surface-2 p-2"
              >
                <SortableGrip label={t("highlights.move", { title: highlight.title })} />
                <HighlightFace cover={highlight.cover} />
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="font-black text-ink">
                    {highlight.title}
                  </Text>
                  <Text className="text-sm text-ink-soft">
                    {t("highlights.count", { count: highlight.storyCount })}
                  </Text>
                </View>
                <IconButton
                  testID={`highlight-edit-${highlight.id}`}
                  label={t("highlights.edit", { title: highlight.title })}
                  icon={<Pencil size={18} color={colors.ink} />}
                  onPress={() =>
                    router.push({
                      pathname: "/stories/highlights/edit",
                      params: { highlightId: highlight.id },
                    })
                  }
                />
                <IconButton
                  testID={`highlight-delete-${highlight.id}`}
                  label={t("highlights.deleteNamed", { title: highlight.title })}
                  icon={<Trash2 size={18} color={colors.danger} />}
                  onPress={() =>
                    void confirm({
                      title: t("highlights.deleteTitle", { title: highlight.title }),
                      description: t("highlights.deleteBody"),
                      confirmLabel: t("highlights.delete"),
                      cancelLabel: t("highlights.cancel"),
                      danger: true,
                      onConfirm: () => void deleteHighlight(highlight),
                    })
                  }
                />
              </View>
            )}
          </Sortable>
          <Button testID="highlights-new" variant="secondary" onPress={create}>
            {t("highlights.createTitle")}
          </Button>
        </>
      )}
    </Page>
  );
}
