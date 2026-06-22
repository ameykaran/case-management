import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAsync } from '@/hooks/useAsync';
import { useCases } from '@/hooks/useCases';
import { useInstancePages } from '@/hooks/useInstancePages';
import { caseLabel, getSlaSummaryAll } from '@/lib/sdk';
import { Card, Badge, PageHeader, Loading, ErrorState, Spinner, SlaBadge, CursorPagination } from '@/components/ui';
import { formatDate, humanize, statusTone } from '@/lib/format';
import { SearchIcon } from '@/components/icons';
import type { CaseInstance, CaseSla } from '@/lib/types';

const STATUS_FILTERS = ['All', 'Running', 'Completed', 'Paused', 'Faulted'] as const;

export function CasesList() {
  const { sdk } = useAuth();
  const navigate = useNavigate();
  const { caseProcessKey, caseDefinition } = useCases();
  const { items, page, setPage, hasNext, loading, error } = useInstancePages(25, caseProcessKey);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<string>('All');

  // SLA summary is one lazy aggregate query (only when this page is open) used to
  // annotate the rows; it is NOT a per-case detail fetch.
  const slaQ = useAsync(() => getSlaSummaryAll(sdk).catch(() => [] as CaseSla[]), []);
  const sla = useMemo(() => new Map((slaQ.data ?? []).map((r) => [r.caseInstanceId, r])), [slaQ.data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      const s = i.latestRunStatus.toLowerCase();
      if (status === 'Running' && !['running', 'in progress', 'inprogress', 'active', 'resuming'].includes(s)) return false;
      if (status === 'Completed' && !['completed', 'closed'].includes(s)) return false;
      if (status === 'Paused' && !['paused', 'pausing'].includes(s)) return false;
      if (status === 'Faulted' && !['faulted', 'failed'].includes(s)) return false;
      if (!q) return true;
      return caseLabel(i).toLowerCase().includes(q) || (i.caseType || '').toLowerCase().includes(q);
    });
  }, [items, query, status]);

  if (loading && items.length === 0) return <Loading label="Loading cases…" />;
  if (error) return <div className="p-7"><ErrorState message={error} /></div>;

  return (
    <div className="p-7">
      <PageHeader
        title={caseDefinition?.name ?? 'Cases'}
        subtitle="Case instances — open one to load its details"
      />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative">
          <SearchIcon width={16} height={16} className="absolute left-2.5 top-2.5 text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter this page…"
            className="w-64 rounded-lg border border-gray-300 py-2 pl-8 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div className="flex flex-wrap rounded-lg border border-gray-300 bg-white p-0.5">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${status === s ? 'bg-brand-600 text-white' : 'text-ink-soft hover:bg-gray-100'}`}
            >
              {s}
            </button>
          ))}
        </div>
        {(loading || slaQ.loading) && <span className="flex items-center gap-1.5 text-xs text-ink-faint"><Spinner className="h-3.5 w-3.5 text-brand-400" /> loading…</span>}
      </div>

      <Card padded={false}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-left text-[11px] uppercase tracking-wide text-ink-faint">
              <th className="px-5 py-2.5 font-medium">Case</th>
              <th className="py-2.5 font-medium">Type</th>
              <th className="py-2.5 font-medium">Status</th>
              <th className="py-2.5 font-medium">SLA</th>
              <th className="py-2.5 font-medium">SLA due</th>
              <th className="py-2.5 pr-5 font-medium">Started</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((inst: CaseInstance) => {
              const s = sla.get(inst.instanceId);
              const overdue = s?.slaStatus === 'breached';
              return (
                <tr
                  key={inst.instanceId}
                  onClick={() => navigate(`/cases/${encodeURIComponent(inst.folderKey)}/${encodeURIComponent(inst.instanceId)}`)}
                  className={`cursor-pointer border-b border-gray-50 last:border-0 hover:bg-gray-50/70 ${overdue ? 'bg-rose-50/40' : ''}`}
                >
                  <td className="px-5 py-3 font-medium text-brand-700">{caseLabel(inst)}</td>
                  <td className="py-3 text-ink-soft">{inst.caseType || '—'}</td>
                  <td className="py-3"><Badge tone={statusTone(inst.latestRunStatus)}>{humanize(inst.latestRunStatus)}</Badge></td>
                  <td className="py-3">{s ? <SlaBadge status={s.slaStatus} /> : <span className="text-ink-faint">—</span>}</td>
                  <td className="py-3">
                    {s?.slaDueTime ? (
                      <span className={overdue ? 'text-rose-600' : s?.slaStatus === 'at-risk' ? 'text-amber-600' : 'text-ink-soft'}>{formatDate(s.slaDueTime, false)}</span>
                    ) : <span className="text-ink-faint">—</span>}
                  </td>
                  <td className="py-3 pr-5 text-ink-soft">{formatDate(inst.startedTime, false)}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-ink-faint">No cases on this page match your filter.</td></tr>
            )}
          </tbody>
        </table>
        <CursorPagination page={page} hasNext={hasNext} onPage={setPage} count={items.length} />
      </Card>
    </div>
  );
}
