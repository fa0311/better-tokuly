declare module "webvtt-parser" {
  export class WebVTTParser {
    constructor(entities?: Record<string, string>);
    parse(input: string, mode?: "metadata" | "chapters"): unknown;
  }
}
