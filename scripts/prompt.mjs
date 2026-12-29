import { registerHooks } from "node:module";
import { writeFileSync } from "node:fs";
registerHooks({
  resolve(spec, ctx, next) {
    return next(spec === "./round" ? "./round.ts" : spec, ctx);
  },
});
const { prompt } = await import("../lib/model.ts");
writeFileSync(
  new URL("../public/model-prompt.txt", import.meta.url),
  prompt + "\n",
);
