import { useState } from 'react';
import { Card } from '@/components/ui';
import { buildTaskUrl, getEmbedTaskUrl } from '@/lib/taskUrl';
import { getUiPathConnection } from '@/lib/uipath-meta';
import type { ActionTask } from '@/lib/types';

/**
 * Renders an Action Center task inline via its embeddable iframe URL. The task
 * UI (form fields, approve/reject actions, attachments) is served by Action
 * Center itself — this app does not re-render the task's contents.
 */
export function TaskEmbed({
  task,
  caseLabel,
  onOpenCase,
}: {
  task: ActionTask;
  caseLabel?: string;
  onOpenCase?: () => void;
}) {
  const [loaded, setLoaded] = useState(false);

  const taskUrl = buildTaskUrl(task.id, getUiPathConnection());
  const embedUrl = getEmbedTaskUrl(taskUrl);

  return (
    <Card padded={false} className="flex h-[72vh] min-h-[480px] flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-ink">{task.title}</h3>
          {caseLabel && <p className="truncate text-[11px] text-ink-faint">{caseLabel}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-3 text-xs">
          {onOpenCase && (
            <button onClick={onOpenCase} className="font-medium text-brand-600 hover:underline">
              Open case
            </button>
          )}
          <a
            href={taskUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-600 hover:underline"
          >
            Action Center ↗
          </a>
        </div>
      </div>

      <div className="relative flex-1 bg-gray-50">
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-ink-faint">
            Loading task…
          </div>
        )}
        <iframe
          src={embedUrl}
          title={task.title}
          className="h-full w-full border-0"
          onLoad={() => setLoaded(true)}
        />
      </div>
    </Card>
  );
}
