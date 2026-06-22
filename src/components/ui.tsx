import { useState } from 'react';
import type { ReactNode } from 'react';
import type { Tone } from '@/lib/format';
import { initials } from '@/lib/format';
import type { SlaStatus, ActorType } from '@/lib/types';

const toneClasses: Record<Tone, string> = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  red: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  blue: 'bg-brand-50 text-brand-700 ring-brand-600/20',
  gray: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
};

export function Badge({ tone = 'gray', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}

export function Dot({ tone = 'gray' }: { tone?: Tone }) {
  const map: Record<Tone, string> = {
    green: 'bg-emerald-500',
    red: 'bg-rose-500',
    amber: 'bg-amber-500',
    blue: 'bg-brand-500',
    gray: 'bg-gray-400',
    violet: 'bg-violet-500',
  };
  return <span className={`inline-block h-2 w-2 rounded-full ${map[tone]}`} />;
}

export function Card({
  children,
  className = '',
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white shadow-card ${padded ? 'p-5' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  title,
  meta,
  right,
}: {
  title: ReactNode;
  meta?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-baseline gap-2">
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        {meta && <span className="text-xs text-ink-faint">{meta}</span>}
      </div>
      {right}
    </div>
  );
}

export function Avatar({ name, className = '' }: { name?: string | null; className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-brand-100 text-brand-700 text-[11px] font-semibold ${className}`}
    >
      {initials(name)}
    </span>
  );
}

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-ink-faint">
      <Spinner className="text-brand-500" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white py-14 text-center">
      <div className="text-sm font-medium text-ink-soft">{title}</div>
      {hint && <div className="mt-1 max-w-md text-xs text-ink-faint">{hint}</div>}
    </div>
  );
}

export function Kpi({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: Tone;
}) {
  const valueColor =
    tone === 'red'
      ? 'text-rose-600'
      : tone === 'green'
        ? 'text-emerald-600'
        : tone === 'amber'
          ? 'text-amber-600'
          : 'text-ink';
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-card">
      <div className="text-xs font-medium text-ink-faint">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${valueColor}`}>{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-ink-faint">{sub}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  right,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = 'default',
  className = '',
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'ghost';
  className?: string;
  title?: string;
}) {
  const styles = {
    default: 'border border-gray-300 bg-white text-ink hover:bg-gray-50',
    primary: 'bg-brand-600 text-white hover:bg-brand-700',
    ghost: 'text-ink-soft hover:bg-gray-100',
  }[variant];
  return (
    <button
      onClick={onClick}
      title={title}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

// ---- SLA badge ----
const SLA_META: Record<SlaStatus, { tone: Tone; label: string }> = {
  'on-track': { tone: 'green', label: 'On track' },
  'at-risk': { tone: 'amber', label: 'At risk' },
  breached: { tone: 'red', label: 'Overdue' },
  completed: { tone: 'gray', label: 'Met' },
  unknown: { tone: 'gray', label: 'No SLA' },
};
export function SlaBadge({ status }: { status?: SlaStatus | null }) {
  const meta = SLA_META[status ?? 'unknown'];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

// ---- actor badge (execution-history actor type) ----
const ACTOR_META: Record<ActorType, { tone: Tone; label: string }> = {
  agent: { tone: 'violet', label: 'Agent' },
  automation: { tone: 'blue', label: 'Automation' },
  human: { tone: 'amber', label: 'Human' },
  api: { tone: 'green', label: 'API' },
  system: { tone: 'gray', label: 'System' },
};
export function ActorBadge({ actor }: { actor: ActorType }) {
  const meta = ACTOR_META[actor];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

// ---- pagination ----
/** Client-side paginator over an already-loaded array. */
export function usePaged<T>(items: T[], pageSize = 25) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const clamped = Math.min(page, pages - 1);
  const slice = items.slice(clamped * pageSize, (clamped + 1) * pageSize);
  return { slice, page: clamped, setPage, total: items.length, pageSize, pages };
}

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;
  const from = page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);
  const btn =
    'rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50';
  return (
    <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-xs text-ink-soft">
      <span>Showing {from}–{to} of {total}</span>
      <div className="flex items-center gap-2">
        <button className={btn} disabled={page <= 0} onClick={() => onPage(page - 1)}>Prev</button>
        <span>Page {page + 1} of {pages}</span>
        <button className={btn} disabled={page >= pages - 1} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

/** Prev/Next pager for server-side cursor pagination (no known total). */
export function CursorPagination({
  page,
  hasNext,
  onPage,
  count,
}: {
  page: number;
  hasNext: boolean;
  onPage: (p: number) => void;
  count: number;
}) {
  const btn =
    'rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50';
  return (
    <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-xs text-ink-soft">
      <span>Page {page + 1} · {count} shown</span>
      <div className="flex items-center gap-2">
        <button className={btn} disabled={page <= 0} onClick={() => onPage(page - 1)}>Prev</button>
        <button className={btn} disabled={!hasNext} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
      <div className="font-semibold">Couldn’t load data from UiPath</div>
      <div className="mt-1 break-words text-rose-600">{message}</div>
    </div>
  );
}
