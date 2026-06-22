import { useState } from 'react';
import { Card, Badge, Loading, ErrorState, EmptyState } from '@/components/ui';
import { SearchIcon } from '@/components/icons';
import type { GlobalVariable } from '@/lib/sdk';

function renderValue(v: unknown): string {
  if (v == null) return '—';
  if (typeof v === 'object') return JSON.stringify(v, null, 2);
  return String(v);
}

export function VariablesTab({
  variables,
  loading,
  error,
}: {
  variables: GlobalVariable[];
  loading: boolean;
  error: string | null;
}) {
  const [q, setQ] = useState('');

  if (loading) return <Loading label="Loading variables…" />;
  if (error) return <ErrorState message={error} />;
  if (variables.length === 0)
    return <EmptyState title="No global variables" hint="This case instance exposes no global variables." />;

  const rows = variables.filter(
    (v) => !q || v.name.toLowerCase().includes(q.toLowerCase()) || renderValue(v.value).toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-soft">
          {variables.length} global variable{variables.length === 1 ? '' : 's'} on this case instance — these are
          what the Overview and Case&nbsp;details binding expressions (<code className="rounded bg-gray-100 px-1 text-[12px]">=vars.…</code>) resolve against.
        </p>
        <div className="relative">
          <SearchIcon width={15} height={15} className="absolute left-2.5 top-2.5 text-ink-faint" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter variables…"
            className="w-56 rounded-lg border border-gray-300 py-2 pl-8 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      <Card padded={false}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-left text-[11px] uppercase tracking-wide text-ink-faint">
              <th className="px-5 py-2.5 font-medium">Name</th>
              <th className="py-2.5 font-medium">Type</th>
              <th className="py-2.5 font-medium">Source</th>
              <th className="py-2.5 pr-5 font-medium">Value</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id || v.name} className="border-b border-gray-50 align-top last:border-0">
                <td className="px-5 py-3 font-mono text-[13px] font-medium text-ink">{v.name}</td>
                <td className="py-3"><Badge tone="gray">{v.type || 'any'}</Badge></td>
                <td className="py-3 text-ink-soft">{v.source || '—'}</td>
                <td className="py-3 pr-5">
                  <pre className="max-w-xl whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-ink-soft">
                    {renderValue(v.value)}
                  </pre>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-ink-faint">No variables match.</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
