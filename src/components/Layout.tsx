import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCases } from '@/hooks/useCases';
import { getRecentCases } from '@/lib/recent';
import type { RecentCase } from '@/lib/recent';
import { getUiPathConnection } from '@/lib/uipath-meta';
import { Avatar } from '@/components/ui';
import {
  HomeIcon,
  CasesIcon,
  ActionsIcon,
  AnalyticsIcon,
  SettingsIcon,
} from '@/components/icons';

const NAV = [
  { to: '/', label: 'Home', Icon: HomeIcon, end: true },
  { to: '/actions', label: 'Actions', Icon: ActionsIcon },
  { to: '/cases', label: 'Cases', Icon: CasesIcon },
  { to: '/analytics', label: 'Analytics', Icon: AnalyticsIcon },
];

function tenantInitials(t: string): string {
  const parts = t.replace(/[_-]+/g, ' ').split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return t.slice(0, 2).toUpperCase();
}

export function Layout({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const { orgName, tenantName } = getUiPathConnection();
  const { caseDefinition } = useCases();
  const location = useLocation();

  // "Recent" = the cases THIS user has opened (localStorage), not an enumeration
  // of all cases. Refresh on navigation and when a case is opened.
  const [recent, setRecent] = useState<RecentCase[]>(getRecentCases());
  useEffect(() => setRecent(getRecentCases()), [location.pathname]);
  useEffect(() => {
    const h = () => setRecent(getRecentCases());
    window.addEventListener('recent-cases-changed', h);
    return () => window.removeEventListener('recent-cases-changed', h);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f6f8]">
      {/* Sidebar */}
      <aside className="flex w-60 shrink-0 flex-col border-r border-gray-200 bg-white">
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#fa4616] text-sm font-bold text-white">
            Ui
          </div>
          <span className="text-[15px] font-semibold tracking-tight">UiPath</span>
        </div>

        {/* Active tenant (single tenant, from the injected uipath.json config). */}
        <div className="mx-3 mb-2">
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-2.5 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-brand-600 text-[10px] font-bold text-white">
              {tenantInitials(tenantName)}
            </span>
            <span className="truncate text-sm font-medium" title={tenantName}>{tenantName}</span>
          </div>
        </div>

        {/* The single case this app manages (scoped via VITE_UIPATH_PROCESS_KEY). */}
        <div className="mx-3 mb-2">
          <div className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Case</div>
          <div className="rounded-lg border border-gray-200 px-2.5 py-2">
            <span className="block truncate text-sm font-medium text-ink" title={caseDefinition?.name}>
              {caseDefinition?.name ?? '—'}
            </span>
            {caseDefinition?.folderName && (
              <span className="block truncate text-[11px] text-ink-faint" title={caseDefinition.folderName}>
                {caseDefinition.folderName}
              </span>
            )}
          </div>
        </div>

        <nav className="mt-1 flex-1 space-y-0.5 px-3">
          {NAV.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-ink-soft hover:bg-gray-50 hover:text-ink'
                }`
              }
            >
              <Icon width={18} height={18} />
              {label}
            </NavLink>
          ))}

          {recent.length > 0 && (
            <div className="pt-5">
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                Recent
              </div>
              {recent.map((inst) => {
                const path = `/cases/${encodeURIComponent(inst.folderKey)}/${encodeURIComponent(inst.instanceId)}`;
                const active = location.pathname === path;
                return (
                  <NavLink
                    key={inst.instanceId}
                    to={path}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] ${
                      active ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-gray-50'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                    <span className="truncate">{inst.label}</span>
                  </NavLink>
                );
              })}
            </div>
          )}
        </nav>

        <div className="border-t border-gray-100 px-3 py-3">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `mb-1 flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium ${
                isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-gray-50'
              }`
            }
          >
            <SettingsIcon width={18} height={18} />
            Settings
          </NavLink>
          <button
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-gray-50"
            title="Sign out"
          >
            <Avatar name={orgName} className="h-7 w-7" />
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-ink">{orgName}</span>
              <span className="block truncate text-[11px] text-ink-faint">Sign out</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
