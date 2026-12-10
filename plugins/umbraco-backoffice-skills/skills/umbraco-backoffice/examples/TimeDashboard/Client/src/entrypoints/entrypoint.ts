import type {
  UmbEntryPointOnInit,
  UmbEntryPointOnUnload,
} from "@umbraco-cms/backoffice/extension-api";
import { UMB_AUTH_CONTEXT } from "@umbraco-cms/backoffice/auth";
import { client } from "../api/client.gen.js";

export const onInit: UmbEntryPointOnInit = (_host, _extensionRegistry) => {
  console.log("Time Dashboard extension loaded");

  _host.consumeContext(UMB_AUTH_CONTEXT, async (authContext) => {
    if (!authContext) return;

    // Sets baseUrl + credentials (the backoffice auth is an httpOnly cookie) and binds the
    // default interceptors (401 retry, problem-details notifications).
    authContext.configureClient(client);
  });
};

export const onUnload: UmbEntryPointOnUnload = (_host, _extensionRegistry) => {
  console.log("Time Dashboard extension unloaded");
};
