import { useQuery } from "@tanstack/react-query";
import type { LegalDocuments } from "#/lib/legal";

/** The operator's documents in `language` (`/legal.json`); they change with a file, so they are kept a while. */
export function useLegalDocuments(language: string) {
  return useQuery({
    queryKey: ["legal", language],
    queryFn: async (): Promise<LegalDocuments> => {
      const response = await fetch(`/legal.json?lang=${encodeURIComponent(language)}`);
      if (!response.ok) throw new Error(`legal documents: ${response.status}`);
      return response.json();
    },
    staleTime: 5 * 60_000,
  });
}
