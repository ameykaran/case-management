import React, { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { listCaseDefinitions } from '@/lib/sdk';
import type { CaseDefinition } from '@/lib/types';

/** The single Maestro case (processKey) this app is scoped to, from the environment. */
export const CASE_PROCESS_KEY = (import.meta.env.VITE_UIPATH_PROCESS_KEY ?? '').trim();

/**
 * Resolves the ONE case process this app manages (from VITE_UIPATH_PROCESS_KEY)
 * to its live definition via a single cheap call. Every page is scoped to this
 * case; there is no case switching. No instances or details are loaded here.
 */
interface CasesContextValue {
  /** The processKey this app is locked to (from VITE_UIPATH_PROCESS_KEY). */
  caseProcessKey: string;
  /** The resolved definition for the scoped case (undefined until loaded / if not found). */
  caseDefinition: CaseDefinition | undefined;
  /** The scoped case as a one-element list — kept for rollup helpers that take a list. */
  definitions: CaseDefinition[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const CasesContext = createContext<CasesContextValue | undefined>(undefined);

export const CasesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { sdk, isAuthenticated } = useAuth();
  const [caseDefinition, setCaseDefinition] = useState<CaseDefinition | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const alive = useRef(true);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!isAuthenticated) return;
    alive.current = true;
    setLoading(true);
    setError(null);

    if (!CASE_PROCESS_KEY) {
      setError('No case configured. Set VITE_UIPATH_PROCESS_KEY to the processKey of the Maestro case this app should manage.');
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const defs = await listCaseDefinitions(sdk);
        if (!alive.current) return;
        const match = defs.find((d) => d.processKey === CASE_PROCESS_KEY);
        if (!match) {
          setError(`Case process "${CASE_PROCESS_KEY}" was not found in this tenant. Check VITE_UIPATH_PROCESS_KEY and your access.`);
        }
        setCaseDefinition(match);
      } catch (e: unknown) {
        if (alive.current) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (alive.current) setLoading(false);
      }
    })();
    return () => {
      alive.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sdk, isAuthenticated, tick]);

  const definitions = useMemo(() => (caseDefinition ? [caseDefinition] : []), [caseDefinition]);

  return (
    <CasesContext.Provider value={{ caseProcessKey: CASE_PROCESS_KEY, caseDefinition, definitions, loading, error, refresh }}>
      {children}
    </CasesContext.Provider>
  );
};

export function useCases(): CasesContextValue {
  const ctx = useContext(CasesContext);
  if (!ctx) throw new Error('useCases must be used within CasesProvider');
  return ctx;
}
