import type { notes } from "@tokuly/api";
import { type Audience, namesItsCircle, noteAudience, sameAudience } from "@tokuly/core/notes";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { useTranslation } from "#/lib/use-translation";
import { useSetVisibility } from "./actions";
import { VisibilityChoices } from "./visibility-choices";

/** Changes who sees a note that is posted: nothing before it is saved. */
export function VisibilityDialog({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t } = useTranslation("notes");
  const setVisibility = useSetVisibility();
  const [value, setValue] = useState<Audience>(() => noteAudience(note));
  const [saving, setSaving] = useState(false);
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("visibility.changeTitle")}
      description={note.replyTo ? t("visibility.replyHint") : undefined}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            {t("visibility.cancel")}
          </Button>
          <Button
            disabled={!namesItsCircle(value) || sameAudience(value, noteAudience(note))}
            loading={saving}
            onClick={async () => {
              setSaving(true);
              const changed = await setVisibility(note, value);
              setSaving(false);
              if (changed) onClose();
            }}
          >
            {t("visibility.save")}
          </Button>
        </>
      }
    >
      <VisibilityChoices value={value} onChange={setValue} disabled={saving} />
    </Dialog>
  );
}
