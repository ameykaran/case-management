// Reads UiPath connection details (org, tenant, base URL) from the `uipath:*`
// meta tags injected by the @uipath/coded-apps-dev plugin (dev) or the platform
// (deploy). The SDK itself reads the same tags at construction time.

const isBrowser = typeof window !== 'undefined' && typeof window.document !== 'undefined';

export function getMetaTagContent(name: string): string | undefined {
  if (!isBrowser) return undefined;
  return document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.content;
}

export interface UiPathConnection {
  orgName: string;
  tenantName: string;
  baseUrl: string;
}

export function getUiPathConnection(): UiPathConnection {
  return {
    orgName: getMetaTagContent('uipath:org-name') ?? '',
    tenantName: getMetaTagContent('uipath:tenant-name') ?? '',
    baseUrl: getMetaTagContent('uipath:base-url') ?? '',
  };
}
