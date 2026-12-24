import { type RefObject, useState } from "react";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { browserFamily, permissionState, requestPermission } from "#/lib/permissions";
import { useTranslation } from "#/lib/use-translation";
import { PermissionFace } from "./permission";
import { type PendingPermission, settlePermission } from "./permission-queue";

/** `askPermission`'s dialog: the explanation before the browser's prompt, or how to allow it again. */
export default function PermissionDialog({
  question,
  over,
}: {
  question: PendingPermission;
  /** The full-screen layer it is asked over (`PermissionHost`). */
  over?: { layer: string; element: RefObject<HTMLElement | null> };
}) {
  const { t } = useTranslation("permissions");
  const [open, setOpen] = useState(true);
  const [asking, setAsking] = useState(false);
  const { kind } = question;
  const name = t(`kinds.${kind}.name`);
  const close = (granted: boolean) => {
    setOpen(false);
    settlePermission(question.id, granted);
  };
  const allow = async () => {
    setAsking(true);
    const state = await requestPermission(kind);
    setAsking(false);
    close(state === "granted");
  };
  const recheck = async () => close((await permissionState(kind)) === "granted");

  if (question.view === "explain") {
    return (
      <Dialog
        open={open}
        layer={over?.layer}
        finalFocus={over?.element}
        onOpenChange={(next) => !next && close(false)}
        dismissible={!asking}
        title={question.title ?? t(`kinds.${kind}.title`)}
        description={question.reason ?? t(`kinds.${kind}.body`)}
        footer={
          <>
            <Button variant="ghost" onClick={() => close(false)} disabled={asking}>
              {t("later")}
            </Button>
            <Button onClick={allow} loading={asking} data-testid="permission-allow">
              {t("allow")}
            </Button>
          </>
        }
      >
        <PermissionFace kind={kind} />
        <p className="text-center text-sm text-ink-soft" data-testid="permission-fallback">
          {t("without", { fallback: question.fallback ?? t(`kinds.${kind}.fallback`) })}
        </p>
      </Dialog>
    );
  }
  return (
    <Dialog
      open={open}
      layer={over?.layer}
      finalFocus={over?.element}
      onOpenChange={(next) => !next && close(false)}
      title={question.view === "refused" ? t("denied.title", { name }) : name}
      description={
        question.view === "refused"
          ? t(`browser.${browserFamily()}`, { name })
          : t("denied.unsupported", { name })
      }
      footer={
        question.view === "refused" ? (
          <>
            <Button variant="ghost" onClick={() => close(false)}>
              {t("later")}
            </Button>
            <Button variant="secondary" onClick={recheck}>
              {t("retry")}
            </Button>
          </>
        ) : undefined
      }
    >
      <p className="text-center text-sm text-ink-soft" data-testid="permission-refused">
        {question.fallback ?? t(`kinds.${kind}.fallback`)}
      </p>
    </Dialog>
  );
}
