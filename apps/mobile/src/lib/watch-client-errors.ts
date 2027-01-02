import { watchClientErrors } from "./client-errors";

// A module of its own: the imports of `index.ts` run before any line of it.
watchClientErrors();
