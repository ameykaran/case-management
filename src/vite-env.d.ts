/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * processKey of the Maestro case this app is scoped to. Injected via the
   * generated `.env`; all other UiPath config (client id, scopes, org, tenant,
   * base URL) comes from the `uipath:*` meta tags, not the environment.
   */
  readonly VITE_UIPATH_PROCESS_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
