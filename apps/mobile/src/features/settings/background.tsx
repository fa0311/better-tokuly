import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { onLanguageFollowed } from "#/lib/language";
import { useSaveRegion } from "./account/save-region";

/** A language chosen for the app in the phone's settings is the account's as well, as one chosen in the app's. */
export default function SettingsBackground() {
  const queryClient = useQueryClient();
  const { mutate } = useSaveRegion();
  useEffect(
    () =>
      onLanguageFollowed((locale) => {
        // Words the server wrote were in the language before: read again.
        void queryClient.invalidateQueries();
        mutate({ locale });
      }),
    [queryClient, mutate],
  );
  return null;
}
