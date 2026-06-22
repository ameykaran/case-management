import { useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAsync } from '@/hooks/useAsync';
import { useCases } from '@/hooks/useCases';
import { insightsTopElementFailed, getSlaSummaryAll } from '@/lib/sdk';
import { tenantMetrics, slaCounts } from '@/lib/metrics';
import { Card, PageHeader, Loading, ErrorState, Kpi, Badge } from '@/components/ui';
import type { CaseSla, TopElementFailed } from '@/lib/types';

function BarChart({ data, color = '#3366ff', fmt }: { data: [string, number][]; color?: string; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  if (data.length === 0) return <p className="py-6 text-center text-sm text-ink-faint">No data</p>;
  return (
    <div className="space-y-2.5">
      {data.map(([label, value]) => (
        <div key={label} className="flex items-center gap-3 text-sm">
          <span className="w-44 shrink-0 truncate text-ink-soft" title={label}>{label}</span>
          <div className="h-5 flex-1 overflow-hidden rounded bg-gray-100">
            <div className="flex h-full items-center justify-end rounded px-1.5 text-[10px] font-semibold text-white" style={{ width: `${(value / max) * 100}%`, background: color, minWidth: 30 }}>
              {fmt ? fmt(value) : value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Analytics() {
  const { sdk } = useAuth();
  const { definitions, caseProcessKey, caseDefinition, loading: casesLoading, error: casesError } = useCases();

  // Top failing steps for this case (Insights RTM — may be unprovisioned).
  const failing = useAsync(async () => {
    const end = new Date();
    const start = new Date(end.getTime() - 30 * 24 * 3600 * 1000);
    try {
      const elements = await insightsTopElementFailed(sdk, start, end, caseProcessKey);
      return { available: true, elements };
    } catch {
      return { available: false, elements: [] as TopElementFailed[] };
    }
  }, [caseProcessKey]);

  const slaQ = useAsync(() => getSlaSummaryAll(sdk).catch(() => [] as CaseSla[]), []);
  const scopedSla = useMemo(
    () => (slaQ.data ?? []).filter((r) => r.processKey === caseProcessKey),
    [slaQ.data, caseProcessKey],
  );
  const metrics = useMemo(() => tenantMetrics(definitions), [definitions]);
  const sla = useMemo(() => slaCounts(scopedSla), [scopedSla]);

  const byStatus = useMemo<[string, number][]>(
    () => [
      ['Active', metrics.active],
      ['Completed', metrics.completed],
      ['Faulted', metrics.faulted],
      ['Paused', metrics.paused],
    ],
    [metrics],
  );
  const slaDist = useMemo<[string, number][]>(
    () => [['On track', sla.onTrack], ['At risk', sla.atRisk], ['Overdue', sla.breached]],
    [sla],
  );
  const failingSteps = useMemo<[string, number][]>(
    () => (failing.data?.elements ?? []).map((r) => [r.elementName, r.failedCount] as [string, number]),
    [failing.data],
  );

  if (casesLoading) return <Loading label="Loading analytics…" />;
  if (casesError) return <div className="p-7"><ErrorState message={casesError} /></div>;

  const insightsOn = !!failing.data?.available;

  return (
    <div className="p-7">
      <PageHeader
        title={caseDefinition ? `Analytics · ${caseDefinition.name}` : 'Analytics'}
        subtitle="Live instance metrics for this case (last 30 days)"
        right={<Badge tone={insightsOn ? 'green' : 'gray'}>{failing.loading ? 'Loading Insights…' : insightsOn ? 'Insights RTM live' : 'Insights RTM unavailable'}</Badge>}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Total instances" value={metrics.total} />
        <Kpi label="Active" value={metrics.active} tone="blue" />
        <Kpi label="Completed" value={metrics.completed} tone="green" />
        <Kpi label="SLA compliance" value={sla.compliance === null ? '—' : `${Math.round(sla.compliance)}%`} tone="green" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-[15px] font-semibold">Instances by status</h3>
          <BarChart color="#0f4cdb" data={byStatus} />
        </Card>
        <Card>
          <h3 className="mb-4 text-[15px] font-semibold">SLA distribution</h3>
          <BarChart color="#f59e0b" data={slaDist} />
        </Card>
        <Card className="lg:col-span-2">
          <h3 className="mb-4 text-[15px] font-semibold">Top failing steps</h3>
          {insightsOn ? (
            <BarChart color="#f43f5e" data={failingSteps} />
          ) : (
            <p className="py-6 text-center text-sm text-ink-faint">
              {failing.loading ? 'Loading…' : 'Top failing steps require Insights Real-Time Monitoring.'}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
