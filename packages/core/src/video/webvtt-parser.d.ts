// CommonJS: its exports are read off the default import. Node (the web's development server renders
// with it) offers such a module no named ones.
declare module "webvtt-parser" {
  class WebVTTParser {
    constructor(entities?: Record<string, string>);
    parse(input: string, mode?: "metadata" | "chapters"): unknown;
  }
  const webvtt: { WebVTTParser: typeof WebVTTParser };
  export default webvtt;
}
