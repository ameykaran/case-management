import { Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { CasesProvider, useCases } from '@/hooks/useCases';
import { Layout } from '@/components/Layout';
import { Spinner, ErrorState } from '@/components/ui';
import { getUiPathConnection } from '@/lib/uipath-meta';
import { Dashboard } from '@/pages/Dashboard';
import { CasesList } from '@/pages/CasesList';
import { CaseDetail } from '@/pages/CaseDetail';
import { ActionsPage } from '@/pages/ActionsPage';
import { Analytics } from '@/pages/Analytics';
import { Settings } from '@/pages/Settings';

function LoginScreen() {
  const { login, isLoading, error } = useAuth();
  const { orgName, tenantName } = getUiPathConnection();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-[#eef1f6] p-6">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#fa4616] text-lg font-bold text-white">
          Ui
        </div>
        <h1 className="text-xl font-semibold text-ink">Case Management</h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Live case workspace powered by the UiPath Maestro Cases API.
        </p>
        <button
          onClick={login}
          disabled={isLoading}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {isLoading && <Spinner className="text-white" />}
          Sign in with UiPath
        </button>
        {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
        <p className="mt-5 text-[11px] text-ink-faint">
          {orgName} / {tenantName}
        </p>
      </div>
    </div>
  );
}

/** Renders the app only once the scoped case (VITE_UIPATH_PROCESS_KEY) is resolved. */
function ScopedApp() {
  const { loading, error } = useCases();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-brand-500">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          <ErrorState message={error} />
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cases" element={<CasesList />} />
        <Route path="/cases/:folderKey/:instanceId" element={<CaseDetail />} />
        <Route path="/actions" element={<ActionsPage />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Layout>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-brand-500">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }
  if (!isAuthenticated) return <LoginScreen />;

  return (
    <CasesProvider>
      <ScopedApp />
    </CasesProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
