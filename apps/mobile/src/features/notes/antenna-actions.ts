import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import { dropAntenna, storeAntenna } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { type AntennaDraft, antennaInput } from "@tokuly/core/notes/rules";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { antennaClient, asAccount } from "./data";

/**
 * Makes an antenna (`antenna` absent) or changes one; `onSaved` gets it as the server keeps it. The
 * form says a refusal itself, under the field it is about.
 */
export function useSaveAntenna(
  antenna: notes.Antenna | undefined,
  onSaved: (saved: notes.Antenna) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draft: AntennaDraft) => {
      const client = antennaClient();
      const input = antennaInput(draft);
      return asAccount(async () =>
        antenna
          ? (await client.updateAntenna({ antennaId: antenna.id, antenna: input })).antenna
          : (await client.createAntenna({ antenna: input })).antenna,
      );
    },
    onSuccess: async (saved) => {
      if (!saved) return;
      await storeAntenna(queryClient, saved);
      say(
        NOTES_ANSWERS,
        antenna ? "notelists:toast.antennaSaved" : "notelists:toast.antennaCreated",
      );
      onSaved(saved);
    },
  });
}

/** Deletes an antenna with what it collected; `onDone` runs once the server agrees. */
export function useDeleteAntenna(antennaId: string, onDone: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      const client = antennaClient();
      return asAccount(async () => {
        await client.deleteAntenna({ antennaId });
        return true;
      });
    },
    onSuccess: async (deleted) => {
      if (!deleted) return;
      // The screen of the antenna goes first: it would read what is gone again.
      onDone();
      say(NOTES_ANSWERS, "notelists:toast.antennaDeleted");
      await dropAntenna(queryClient, antennaId);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notelists" })),
  });
}
