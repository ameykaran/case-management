import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAsync } from '@/hooks/useAsync';
import { getCaseActionTasks } from '@/lib/sdk';
import { Card, Badge, Loading, ErrorState, EmptyState } from '@/components/ui';
import { TaskEmbed } from '@/components/TaskEmbed';
import { formatDate, priorityTone } from '@/lib/format';
import type { ActionTask } from '@/lib/types';

export function ActionsTab({ instanceId }: { instanceId: string }) {
  const { sdk } = useAuth();
  const { data, loading, error } = useAsync(() => getCaseActionTasks(sdk, instanceId), [instanceId]);
  const [filter, setFilter] = useState<'Open' | 'Completed'>('Open');
  const [selected, setSelected] = useState<ActionTask | null>(null);

  const { open, completed } = useMemo(() => {
    const all = data ?? [];
    return {
      open: all.filter((t) => (t.status || '').toLowerCase() !== 'completed'),
      completed: all.filter((t) => (t.status || '').toLowerCase() === 'completed'),
    };
  }, [data]);

  if (loading) return <Loading label="Loading action tasks…" />;
  if (error) return <ErrorState message={error} />;
  if (!data || data.length === 0) return <EmptyState title="No action tasks" hint="No Action Center tasks are linked to this case." />;

  const list = filter === 'Open' ? open : completed;
  const active = selected ?? list[0] ?? null;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div>
        <div className="mb-3 flex gap-4 border-b border-gray-200">
          {(['Open', 'Completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setSelected(null); }}
              className={`-mb-px border-b-2 px-1 pb-2 text-sm font-medium ${
                filter === f ? 'border-brand-600 text-brand-700' : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              {f} ({f === 'Open' ? open.length : completed.length})
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {list.map((t) => {
            const isActive = active?.id === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelected(t)}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  isActive ? 'border-brand-300 bg-brand-50/60 ring-1 ring-brand-200' : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-ink">{t.title}</span>
                  <Badge tone={priorityTone(t.priority)}>{t.priority}</Badge>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-ink-faint">
                  <span>{t.assignedToUser?.displayName || t.taskAssigneeName || 'Unassigned'}</span>
                  <span>{formatDate(t.taskSlaDetail?.expiryTime, false)}</span>
                </div>
              </button>
            );
          })}
          {list.length === 0 && <div className="py-8 text-center text-sm text-ink-faint">Nothing here.</div>}
        </div>
      </div>

      {active ? (
        <TaskEmbed key={active.id} task={active} />
      ) : (
        <Card><div className="py-16 text-center text-sm text-ink-faint">Select a task to open it</div></Card>
      )}
    </div>
  );
}
