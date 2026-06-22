import { useAuth } from '@/hooks/useAuth';
import { useCases } from '@/hooks/useCases';
import { Card, PageHeader, Button } from '@/components/ui';
import { getUiPathConnection } from '@/lib/uipath-meta';

export function Settings() {
  const { logout } = useAuth();
  const { caseDefinition, caseProcessKey } = useCases();
  const { orgName, tenantName, baseUrl } = getUiPathConnection();

  const connection: Record<string, string> = {
    Organization: orgName,
    Tenant: tenantName,
    'Base URL': baseUrl,
  };

  return (
    <div className="p-7">
      <PageHeader title="Settings" subtitle="Connection and workspace details" />

      <div className="grid max-w-3xl grid-cols-1 gap-5">
        <Card>
          <h3 className="mb-3 text-[13px] font-semibold text-ink">UiPath connection</h3>
          <dl className="divide-y divide-gray-50">
            {Object.entries(connection).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-2.5 text-sm first:pt-0">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="font-mono text-[13px] font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <h3 className="mb-3 text-[13px] font-semibold text-ink">Scoped case</h3>
          <dl className="divide-y divide-gray-50">
            <div className="flex items-center justify-between py-2.5 text-sm first:pt-0">
              <dt className="text-ink-soft">Case</dt>
              <dd className="font-medium text-ink">{caseDefinition?.name ?? '—'}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5 text-sm">
              <dt className="text-ink-soft">Folder</dt>
              <dd className="font-medium text-ink">{caseDefinition?.folderName ?? '—'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <dt className="text-ink-soft">Process key</dt>
              <dd className="truncate font-mono text-[13px] font-medium text-ink" title={caseProcessKey}>{caseProcessKey}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h3 className="mb-1 text-[13px] font-semibold text-ink">Session</h3>
          <p className="mb-3 text-sm text-ink-soft">Sign out of this UiPath session.</p>
          <Button variant="default" onClick={logout}>Sign out</Button>
        </Card>
      </div>
    </div>
  );
}
