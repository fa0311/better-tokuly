import { Platform } from "react-native";
import { Toaster as SonnerToaster, toast as sonner } from "sonner-native";
import { sayInSheet } from "#/components/sheet-error";
import { sticker, useTheme } from "#/lib/theme";

/**
 * A short message that comes and goes by itself: something was done, or failed (the web's
 * `sonner`, through `sonner-native`, under the same calls). `toast(message)` informs,
 * `toast.success` confirms what the person did, `toast.error` says what went wrong
 * (`errorMessage(error)`). A toast never asks anything: a question is a `confirm()`.
 *
 * Android draws an open sheet over the toasts, so there an error is said in the sheet as well.
 */
export const toast: typeof sonner = Platform.OS === "android" ? withSheets(sonner) : sonner;

function withSheets(plain: typeof sonner): typeof sonner {
  const error: typeof sonner.error = (title, options) => {
    if (typeof title === "string") sayInSheet(title);
    return plain.error(title, options);
  };
  const said = ((...args: Parameters<typeof sonner>) => plain(...args)) as typeof sonner;
  return Object.assign(said, plain, { error });
}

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
