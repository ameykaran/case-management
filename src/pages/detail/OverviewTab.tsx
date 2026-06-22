import { useAuth } from '@/hooks/useAuth';
import { useAsync } from '@/hooks/useAsync';
import { getCaseActionTasks } from '@/lib/sdk';
import { Card, Badge, Spinner } from '@/components/ui';
import { formatDate, humanize, statusTone, priorityTone, looksLikeMoney } from '@/lib/format';
import { IncidentsCard } from '@/components/IncidentsCard';
import { parseDetails, type VarContext } from '@/lib/expr';
import type { CaseInstance, CaseStage } from '@/lib/types';

/** Render an overview "details" blob, resolving =vars.* expressions against the context. */
function OverviewDetails({ details, ctx }: { details: string; ctx: VarContext }) {
  const pairs = parseDetails(details, ctx);
  if (pairs) {
    return (
      <dl className="divide-y divide-gray-50">
        {pairs.map((p, i) => (
          <div key={i} className="flex items-start justify-between gap-4 py-2 text-sm">
            <dt className="text-ink-soft">{p.label}</dt>
            <dd
              className={`text-right font-medium ${
                !p.resolved ? 'font-mono text-[11px] text-ink-faint' : looksLikeMoney(p.value) ? 'text-emerald-600' : 'text-ink'
              }`}
            >
              {p.value}
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">{details}</p>;
}

export function OverviewTab({
  inst,
  ctx,
  stages,
}: {
  inst: CaseInstance;
  ctx: VarContext;
  stages: CaseStage[];
}) {
  const { sdk } = useAuth();
  const tasks = useAsync(() => getCaseActionTasks(sdk, inst.instanceId), [inst.instanceId]);

  const overview = inst.caseAppConfig?.overview ?? [];
  const completedStages = stages.filter((s) => s.status.toLowerCase().includes('complet')).length;

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-5">
        {/* Live incidents for this case (shown only when there are any) */}
        <IncidentsCard instanceId={inst.instanceId} folderKey={inst.folderKey} />

        {/* Overview sections from caseAppConfig (resolved values only) */}
        {overview.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {overview.map((section, i) => (
              <Card key={i}>
                <h3 className="mb-2 text-[13px] font-semibold text-ink">{section.title}</h3>
                <OverviewDetails details={section.details} ctx={ctx} />
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-ink-soft">
              This case has no overview configured. Open the Stages, Actions or History tabs for
              live execution data.
            </p>
          </Card>
        )}

        {/* Action tasks for this case (CaseInstances.getActionTasks) */}
        <Card padded={false}>
          <div className="flex items-center justify-between px-5 py-3.5">
            <h3 className="text-[15px] font-semibold">Actions</h3>
            {tasks.loading && <Spinner className="h-4 w-4 text-brand-400" />}
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-y border-gray-100 text-left text-[11px] uppercase tracking-wide text-ink-faint">
                <th className="px-5 py-2 font-medium">Name</th>
                <th className="py-2 font-medium">Assignee</th>
                <th className="py-2 font-medium">Due</th>
                <th className="py-2 font-medium">Priority</th>
                <th className="py-2 pr-5 font-medium">State</th>
              </tr>
            </thead>
            <tbody>
              {(tasks.data ?? []).map((t) => (
                <tr key={t.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium text-ink">{t.title}</td>
                  <td className="py-3 text-ink-soft">{t.assignedToUser?.displayName || t.taskAssigneeName || 'Unassigned'}</td>
                  <td className="py-3 text-ink-soft">{formatDate(t.taskSlaDetail?.expiryTime, false)}</td>
                  <td className="py-3"><Badge tone={priorityTone(t.priority)}>{t.priority}</Badge></td>
                  <td className="py-3 pr-5"><Badge tone={statusTone(t.status)}>{humanize(t.status)}</Badge></td>
                </tr>
              ))}
              {tasks.data && tasks.data.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-ink-faint">No action tasks for this case.</td></tr>
              )}
              {tasks.error && (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-rose-500">{tasks.error}</td></tr>
              )}
            </tbody>
          </table>
        </Card>
      </div>

      {/* Right rail */}
      <div className="space-y-4">
        <Card>
          <h3 className="mb-3 text-[13px] font-semibold text-ink">Case progress</h3>
          <div className="mb-1 flex items-center justify-between text-xs text-ink-soft">
            <span>{completedStages} of {stages.length} stages complete</span>
            <span>{stages.length ? Math.round((completedStages / stages.length) * 100) : 0}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${stages.length ? (completedStages / stages.length) * 100 : 0}%` }} />
          </div>
          <ul className="mt-3 space-y-1.5">
            {stages.map((s) => (
              <li key={s.id} className="flex items-center justify-between text-[13px]">
                <span className="text-ink-soft">{s.name}</span>
                <Badge tone={statusTone(s.status)}>{humanize(s.status)}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-2 text-[13px] font-semibold text-ink">Details</h3>
          <Meta label="Case type" value={inst.caseType || '—'} />
          <Meta label="Started" value={formatDate(inst.startedTime)} />
          <Meta label="Started by" value={inst.startedByUser || 'Unknown'} />
          <Meta label="Completed" value={inst.completedTime ? formatDate(inst.completedTime) : '—'} />
        </Card>
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-t border-gray-50 py-2 text-sm first:border-0">
      <span className="text-ink-soft">{label}</span>
      <span className="max-w-[60%] truncate text-right font-medium text-ink" title={value}>{value}</span>
    </div>
  );
}
