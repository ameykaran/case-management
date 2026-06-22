// Minimal shapes mirroring the @uipath/uipath-typescript Cases/Tasks responses
// that this app consumes. These describe REAL API data — nothing is mocked.

export interface CaseAppOverview {
  title: string;
  details: string;
}

export interface CaseAppConfig {
  caseSummary?: string;
  overview?: CaseAppOverview[];
}

export interface CaseInstance {
  instanceId: string;
  folderKey: string;
  processKey: string;
  packageId: string;
  packageVersion?: string;
  latestRunId?: string;
  latestRunStatus: string;
  instanceDisplayName: string;
  startedByUser?: string;
  source?: string;
  startedTime: string;
  completedTime?: string | null;
  caseType?: string;
  caseTitle?: string;
  caseAppConfig?: CaseAppConfig;
}

export interface StageTask {
  id: string;
  name: string;
  status: string;
  type: string;
  startedTime?: string;
  completedTime?: string;
}

export interface StageSLA {
  length?: number;
  duration?: string;
}

export interface CaseStage {
  id: string;
  name: string;
  status: string;
  sla?: StageSLA;
  tasks: StageTask[][];
}

export interface ElementExecution {
  elementId: string;
  elementName: string;
  elementType?: string;            // BPMN type: Task, ServiceTask, UserTask, SendTask, BoundaryEvent, *Gateway, *Event, SubProcess, CallActivity
  elementExtensionType?: string;   // UiPath semantics: Orchestrator.StartAgentJob, Actions.HITL, Orchestrator.StartJob, Orchestrator.ExecuteApiWorkflowAsync, Intsvc.*, Maestro.*
  parentElementId?: string | null;
  caseStageElementId?: string | null;
  startedTime: string;
  completedTime?: string | null;
  status: string;
  processKey: string;
  externalLink?: string;
  maestroLink?: string;
}

export interface ExecutionHistory {
  instanceId: string;
  instanceDisplayName: string;
  status: string;
  startedTime: string;
  completedTime?: string | null;
  elementExecutions: ElementExecution[];
}

export interface ActionTask {
  id: number;
  title: string;
  status: string;
  type: string;
  priority: string;
  createdTime?: string;
  completedTime?: string | null;
  action?: string | null;
  actionLabel?: string | null;
  taskAssigneeName?: string | null;
  assignedToUser?: { displayName?: string } | null;
  taskSlaDetail?: { expiryTime?: string; status?: string } | null;
  /** The human task's form field values (the actual task content). */
  data?: Record<string, unknown> | null;
}

export interface CaseDefinition {
  processKey: string;
  packageId: string;
  name: string;
  folderKey: string;
  folderName: string;
  versionCount: number;
  pendingCount: number;
  runningCount: number;
  completedCount: number;
  pausedCount: number;
  cancelledCount: number;
  faultedCount: number;
  retryingCount: number;
}

// Enrichment derived from getStages + getActionTasks for a single instance.
export interface CaseEnrichment {
  currentStage?: string;
  currentStageStatus?: string;
  slaTime?: string | null;
  slaStatus?: 'breached' | 'at-risk' | 'on-track' | null;
  priority?: string | null;
  openTasks: number;
}

export type EnrichedCase = CaseInstance & { enrichment?: CaseEnrichment };

// ---- SLA summary (from CaseInstances.getSlaSummary / getStagesSlaSummary) ----
export type SlaStatus = 'on-track' | 'at-risk' | 'breached' | 'completed' | 'unknown';

export interface CaseSla {
  caseInstanceId: string;
  folderKey?: string;
  name?: string;
  processKey?: string;
  slaDueTime?: string | null;
  slaStatus: SlaStatus;
  instanceStatus?: string;
}

export interface StageSla {
  elementId: string;
  name: string;
  latestStatus: string;
  slaDueTime?: string | null;
  slaStatus: SlaStatus;
}

// ---- Cases insights (analytics) ----
export interface TopRunCount { processKey: string; name?: string; runCount: number }
export interface TopFaultedCount { processKey: string; name?: string; faultedCount: number }
export interface TopDuration { processKey: string; name?: string; duration: number }
export interface TopElementFailed { elementName: string; elementType: string; processKey: string; failedCount: number }
export interface StatusTimelinePoint { startTime: string; status: string; count: number }

// ---- actor classification for execution history ----
export type ActorType = 'agent' | 'automation' | 'human' | 'api' | 'system';

export interface HistoryEvent extends ElementExecution {
  actor: ActorType;
  label: string;        // sanitized, human-readable
  stageName: string;    // stage this element belongs to (or 'Other')
}

export interface HistoryStageGroup {
  stage: string;
  status?: string;
  events: HistoryEvent[];
}

// ---- conversational agent ----
export interface AgentInfo {
  id: number;
  name: string;
  folderId?: number;
  processKey?: string;
  description?: string;
}

// Aggregated agent output surfaced as the case overview.
export interface AgentOutput {
  elementName: string;
  text: string;
}

// ---- incidents (from ProcessInstances.getIncidents) ----
export interface CaseIncident {
  incidentId: string;
  incidentStatus?: string;       // Open | Closed
  incidentType?: string;         // System | User | Deployment
  incidentSeverity?: string;     // Error | Warning
  errorCode?: string;
  errorMessage?: string;
  errorTime?: string;
  errorDetails?: string;
  elementId?: string;
  elementActivityName?: string;
}
