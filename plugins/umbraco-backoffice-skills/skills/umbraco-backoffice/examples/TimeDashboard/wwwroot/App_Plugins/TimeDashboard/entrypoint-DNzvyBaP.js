import { UMB_AUTH_CONTEXT as s } from "@umbraco-cms/backoffice/auth";
import { c as i } from "./client.gen-CNBehwXG.js";
const c = (o, e) => {
  console.log("Time Dashboard extension loaded"), o.consumeContext(s, async (n) => {
    n && n.configureClient(i);
  });
}, l = (o, e) => {
  console.log("Time Dashboard extension unloaded");
};
export {
  c as onInit,
  l as onUnload
};
//# sourceMappingURL=entrypoint-DNzvyBaP.js.map
