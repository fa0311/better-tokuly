import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { onLanguageFollowed } from "#/lib/language";
import { tellChangedLanguage, useSaveRegion } from "./account/save-region";

/** A language chosen for the app in the phone's settings is the account's as well, as one chosen in the app's. */
export default function SettingsBackground() {
  const queryClient = useQueryClient();
  const { mutate } = useSaveRegion();
  useEffect(() => {
    // Words the server wrote were in the language before.
    const readAgain = () => void queryClient.invalidateQueries();
    // Nobody pressed anything here: a start says nothing of a failure, and the next one tries again.
    tellChangedLanguage().then(
      (told) => told && readAgain(),
      () => {},
    );
    return onLanguageFollowed((locale) => {
      readAgain();
      mutate({ locale });
    });
  }, [queryClient, mutate]);
  return null;
}
