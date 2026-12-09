import { Toaster as SonnerToaster, toast } from "sonner-native";
import { sticker, useTheme } from "#/lib/theme";

/**
 * A short message that comes and goes by itself: something was done, or failed (the web's
 * `sonner`, through `sonner-native`, under the same calls). `toast(message)` informs,
 * `toast.success` confirms what the person did, `toast.error` says what went wrong
 * (`errorMessage(error)`). A toast never asks anything: a question is a `confirm()`.
 */
export { toast };

/**
 * Where toasts are drawn: once, in the root layout. On top of the screen, clear of the status
 * bar, above modal screens too (`fullWindowOverlay`, iOS); swiped up or sideways, it goes.
 */
export function Toaster() {
  const { colors, dark } = useTheme();
  return (
    <SonnerToaster
      position="top-center"
      theme={dark ? "dark" : "light"}
      fullWindowOverlay
      swipeToDismissDirection="up"
      visibleToasts={3}
      duration={4000}
      toastOptions={{
        style: {
          ...sticker(colors, "sm"),
          borderRadius: 16,
          backgroundColor: colors.surface,
        },
        titleStyle: { color: colors.ink, fontWeight: "800", fontSize: 15 },
        descriptionStyle: { color: colors["ink-soft"], fontSize: 13 },
      }}
    />
  );
}
