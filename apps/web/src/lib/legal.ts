/**
 * The documents an operator owes the people of their server: the terms of service, the privacy
 * policy and the community rules. Tokuly ships none of them: the operator writes each one, as a
 * Markdown file in the configuration directory or as a page of their own elsewhere, and until
 * then its page says that it is not written yet.
 *
 *   <TOKULY_LEGAL_DIR>/<document>.<language>.md   the text in one language (`terms.ja.md`)
 *   <TOKULY_LEGAL_DIR>/<document>.md              the text for every other language
 *   TOKULY_TERMS_URL, TOKULY_PRIVACY_URL, TOKULY_RULES_URL
 *                                                 a page elsewhere instead (`https` only); it wins
 *
 * `TOKULY_LEGAL_DIR` is `/etc/tokuly/legal` unless set: `config/legal/` of a Compose deployment.
 */
export const LEGAL_DOCUMENTS = ["terms", "privacy", "rules"] as const;
export type LegalDocumentName = (typeof LEGAL_DOCUMENTS)[number];

/** One document as its page shows it. */
export type LegalDocument =
  | { kind: "markdown"; source: string }
  | { kind: "url"; url: string }
  /** The operator has not written it. */
  | { kind: "missing" };

export type LegalDocuments = Record<LegalDocumentName, LegalDocument>;

/** The page of each document. */
export const LEGAL_PATHS = {
  terms: "/terms",
  privacy: "/privacy",
  rules: "/rules",
} as const satisfies Record<LegalDocumentName, string>;

const DEFAULT_DIRECTORY = "/etc/tokuly/legal";
/** A text longer than this is not a document someone reads; the page says it is missing. */
export const LEGAL_MAX_BYTES = 512 * 1024;

const URL_VARIABLE = {
  terms: "TOKULY_TERMS_URL",
  privacy: "TOKULY_PRIVACY_URL",
  rules: "TOKULY_RULES_URL",
} as const satisfies Record<LegalDocumentName, string>;

/** A language tag as a file name may carry it (`ja`, `pt-BR`, `zh-Hans`); anything else names no file. */
const LANGUAGE = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

function externalUrl(value: string | undefined): string | undefined {
  try {
    const url = new URL((value ?? "").trim());
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The documents for `language`. `read` returns a file's text, or `undefined` when there is no
 * such file (or it cannot be read): the caller owns the file system.
 */
export async function legalDocuments(
  env: Record<string, string | undefined>,
  language: string,
  read: (path: string) => Promise<string | undefined>,
): Promise<LegalDocuments> {
  const directory = (env.TOKULY_LEGAL_DIR?.trim() || DEFAULT_DIRECTORY).replace(/\/+$/, "");
  const one = async (name: LegalDocumentName): Promise<LegalDocument> => {
    const url = externalUrl(env[URL_VARIABLE[name]]);
    if (url) return { kind: "url", url };
    const files = [
      ...(LANGUAGE.test(language) ? [`${directory}/${name}.${language}.md`] : []),
      `${directory}/${name}.md`,
    ];
    for (const file of files) {
      const source = (await read(file))?.trim();
      if (source && source.length <= LEGAL_MAX_BYTES) return { kind: "markdown", source };
    }
    return { kind: "missing" };
  };
  const [terms, privacy, rules] = await Promise.all([one("terms"), one("privacy"), one("rules")]);
  return { terms, privacy, rules };
}
