import { createContext, type ReactNode, useContext, useEffect } from "react";
import { createPortal } from "react-dom";
import { Toaster } from "sonner";
import { onSecondWindowClosed } from "#/lib/second-window";

const PopupRoot = createContext<HTMLElement | undefined>(undefined);

/** Where a popup goes: the page of the window it is opened in. */
export const usePopupRoot = () => useContext(PopupRoot);

/** Draws its children into a window opened with `openSecondWindow`. */
export function SecondWindow({
  target,
  title,
  onClosed,
  children,
}: {
  target: Window;
  title: string;
  onClosed(): void;
  children: ReactNode;
}) {
  const { body } = target.document;
  useEffect(() => {
    target.document.title = title;
  }, [target, title]);
  useEffect(() => onSecondWindowClosed(target, onClosed), [target, onClosed]);
  return createPortal(
    <PopupRoot value={body}>
      {children}
      <Toaster position="bottom-center" theme="system" richColors />
    </PopupRoot>,
    body,
  );
}
