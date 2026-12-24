import { Bell, BellOff } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IconButton } from "#/components/button";
import { Dialog } from "#/components/dialog";
import { CheckRow } from "#/components/fields";
import { noticePermission, noticesOn, setNotices } from "./notices";

/** The switch of the system's notifications, behind a bell that shows how it stands. */
export function NoticesButton() {
  const { t } = useTranslation("studio");
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(noticesOn);
  const permission = noticePermission();
  return (
    <>
      <IconButton
        label={t("notices.title")}
        onClick={() => {
          setOn(noticesOn());
          setOpen(true);
        }}
      >
        {on ? <Bell /> : <BellOff />}
      </IconButton>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("notices.title")}>
        <CheckRow
          label={t("notices.switch")}
          hint={t("notices.switchHint")}
          checked={on}
          onChange={(wanted) => void setNotices(wanted).then(setOn)}
        />
        {/* Always there, so that nothing moves when the answer to the system's question comes. */}
        <p className="min-h-10 text-sm text-ink-soft" role="status">
          {(permission === "denied" || permission === "unsupported") && t("notices.refused")}
        </p>
      </Dialog>
    </>
  );
}
