import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import {
  patchStamp,
  refreshHoldings,
  STAMP_META_FIELDS,
  stampKeys,
  stampQueries,
} from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { parseStampWords } from "@tokuly/core/stamps/rules";
import { Download, Heart, Pencil, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog, DialogActions } from "#/components/ui/dialog";
import { refuseFields, savedWhole, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { libraryClient, storeClient, useToggleFavorite } from "./api";
import { PackCover, PackMaker, PriceTag } from "./parts";
import { PurchaseDialog } from "./purchase";
import { StampImage } from "./stamp-image";
import { type StampMeta, StampMetaFields } from "./stamp-meta";

export interface StampSheetProps {
  /** The stamp to show. The sheet is open while this is set. */
  stampId: string | undefined;
  /** Called when the person closes the sheet: clear `stampId`. */
  onClose(): void;
}

/**
 * What to show when someone taps a stamp — one they received in a chat, or
 * one in a grid: the stamp at full size (animations play), a favourite
 * button, "save" for stamps they do not have yet (adds its pack, or copies a
 * friend's personal stamp), the pack it comes from, and rename / delete for
 * their own personal stamps.
 */
export function StampSheet({ stampId, onClose }: StampSheetProps) {
  // The last stamp stays rendered while the sheet animates out.
  const [shown, setShown] = useState(stampId);
  if (stampId && stampId !== shown) setShown(stampId);
  return shown ? (
    <Sheet key={shown} stampId={shown} open={Boolean(stampId)} onClose={onClose} />
  ) : null;
}

function Sheet({ stampId, open, onClose }: { stampId: string; open: boolean; onClose(): void }) {
  const { t } = useTranslation("stamps");
  const queryClient = useQueryClient();
  const query = useQuery({
    ...stampQueries.stamp(storeClient, stampId),
    enabled: open,
    staleTime: 0,
  });
  const data = query.data;
  const item = data?.stamp;
  const ref = item?.stampRef;
  const pack = data?.pack;
  const mine = Boolean(item?.personal && item.usable);

  const favorite = useToggleFavorite();
  const [editing, setEditing] = useState<StampMeta | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [buying, setBuying] = useState<stamp.PackSummary | null>(null);

  const refresh = () =>
    Promise.all([
      refreshHoldings(queryClient),
      queryClient.invalidateQueries({ queryKey: stampKeys.stamp(stampId) }),
    ]);
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "stamps" }));

  const save = useMutation({
    mutationFn: () => libraryClient().saveStamp({ stampId }),
    onSuccess: (response) => {
      switch (response.outcome) {
        case stamp.SaveOutcome.PACK_INSTALLED:
          say(STAMPS_ANSWERS, "toast.savedPack", { name: response.pack?.name ?? "" });
          break;
        case stamp.SaveOutcome.SAVED_AS_PERSONAL:
          say(STAMPS_ANSWERS, "toast.savedPersonal");
          break;
        case stamp.SaveOutcome.PURCHASE_REQUIRED:
          if (response.pack) setBuying(response.pack);
          break;
        default:
          say(STAMPS_ANSWERS, "toast.alreadySaved");
      }
      return refresh();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: () => libraryClient().deletePersonalStamp({ stampId }),
    onSuccess: () => {
      onClose();
      say(STAMPS_ANSWERS, "toast.deleted");
      return refreshHoldings(queryClient);
    },
    onError,
  });

  const title = editing
    ? t("stamp.edit")
    : ref?.name || (query.isPending ? " " : t("stamp.unnamed"));

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && onClose()} title={title}>
        {!item || !ref || notRead(query) ? (
          <NotRead
            compact
            query={query}
            namespace="stamps"
            loading={
              <div className="flex flex-col items-center gap-4">
                <Skeleton className="size-48 rounded-[2rem]" />
                <Skeleton className="h-11 w-56 rounded-full" />
              </div>
            }
          />
        ) : editing ? (
          <PersonalStampForm
            stampId={stampId}
            initial={editing}
            image={
              <StampImage
                stamp={ref}
                image={item.image}
                size={96}
                play="always"
                className="self-center"
              />
            }
            onSaved={refresh}
            onDone={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="grid w-full place-items-center rounded-[2rem] bg-surface-2 py-6">
              <StampImage stamp={ref} size={208} play="always" className="animate-pop-in" />
            </div>

            {(item.emoji || item.keywords.length > 0) && (
              <div className="flex flex-wrap justify-center gap-1.5">
                {item.emoji && <Chip className="text-sm">{item.emoji}</Chip>}
                {item.keywords.map((keyword) => (
                  <Chip key={keyword}>{keyword}</Chip>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-2">
              {item.usable && (
                <Button
                  variant="secondary"
                  aria-pressed={item.favorited}
                  icon={
                    <Heart className={cn("size-4", item.favorited && "fill-current text-pink")} />
                  }
                  onClick={() => favorite.mutate({ stampId, favorited: !item.favorited })}
                >
                  {item.favorited ? t("stamp.unfavorite") : t("stamp.favorite")}
                </Button>
              )}
              {data.canSave && (
                <Button
                  variant="lime"
                  icon={<Download className="size-4" />}
                  loading={save.isPending}
                  onClick={() => save.mutate()}
                >
                  {t("stamp.save")}
                </Button>
              )}
              {mine && (
                <>
                  <Button
                    size="icon"
                    variant="secondary"
                    aria-label={t("stamp.edit")}
                    onClick={() =>
                      setEditing({
                        name: ref.name,
                        emoji: item.emoji,
                        keywords: item.keywords.join(" "),
                      })
                    }
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-danger"
                    aria-label={t("common:actions.delete")}
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </>
              )}
            </div>

            {item.personal && !mine && (
              <p className="text-center text-sm text-ink-soft">{t("stamp.personalOfOther")}</p>
            )}
            {mine && <p className="text-center text-sm text-ink-soft">{t("stamp.personalMine")}</p>}

            {pack && (
              <Row
                card
                link={{ to: "/stamps/$packId", params: { packId: pack.shortId || pack.id } }}
                onClick={onClose}
                leading={<PackCover pack={pack} className="size-14 shrink-0 rounded-xl" />}
                title={pack.name}
                below={
                  <span className="flex min-w-0 items-center gap-2 text-xs">
                    <PackMaker pack={pack} />
                    <PriceTag pack={pack} className="shrink-0" />
                  </span>
                }
              />
            )}
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t("stamp.deleteTitle")}
        description={t("stamp.deleteBody")}
        confirmLabel={t("common:actions.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
      {buying && (
        <PurchaseDialog pack={buying} open onOpenChange={(next) => !next && setBuying(null)} />
      )}
    </>
  );
}

/** Renames one of the person's own stamps: its name, emoji and search words. */
function PersonalStampForm({
  stampId,
  initial,
  image,
  onSaved,
  onDone,
  onCancel,
}: {
  stampId: string;
  initial: StampMeta;
  image: ReactNode;
  onSaved(): Promise<unknown>;
  onDone(): void;
  onCancel(): void;
}) {
  const { t } = useTranslation("stamps");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: initial,
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await libraryClient().updatePersonalStamp({
          stampId,
          name: value.name.trim(),
          emoji: value.emoji,
          keywords: { keywords: parseStampWords(value.keywords) },
        });
        if (response.stamp) patchStamp(queryClient, stampId, response.stamp);
        say(STAMPS_ANSWERS, "toast.renamed");
        await onSaved();
        if (savedWhole(formApi, value)) onDone();
      } catch (error) {
        const message = refuseFields(form, error, STAMP_META_FIELDS, "stamps");
        if (message) toast.error(message);
      }
    },
  });
  const saving = useStore(form.store, (state) => state.isSubmitting);
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
        {image}
        <StampMetaFields form={form} autoFocus />
        <DialogActions>
          <Button variant="ghost" onClick={onCancel} disabled={saving}>
            {t("common:actions.cancel")}
          </Button>
          <form.SubmitButton>{t("common:actions.save")}</form.SubmitButton>
        </DialogActions>
      </form.Form>
    </form.AppForm>
  );
}
