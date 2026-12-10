import { UMB_AUTH_CONTEXT } from "@umbraco-cms/backoffice/auth";
import type {
  UmbEntryPointOnInit,
  UmbEntryPointOnUnload,
} from "@umbraco-cms/backoffice/extension-api";
import { client } from "../api";

// load up the manifests here
export const onInit: UmbEntryPointOnInit = (_host, _extensionRegistry) => {
  console.log('🚀 Entrypoint onInit called');
  _host.consumeContext(UMB_AUTH_CONTEXT, (_auth) => {
    console.log('🔐 Auth context received:', !!_auth);
    if (!_auth) return;
    // Sets baseUrl + credentials (the backoffice auth is an httpOnly cookie) and binds the
    // default interceptors (401 retry, problem-details notifications).
    _auth.configureClient(client);
    console.log('✅ API client configured');
  });
};

export const onUnload: UmbEntryPointOnUnload = (_host, _extensionRegistry) => {
  console.log("Goodbye from my extension 👋");
};
