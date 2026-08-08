export interface Env {
  AI: Ai;
  MIGRATION_WORKFLOW: Workflow;
  MIGRATION_SESSION: DurableObjectNamespace;
  MIGRATION_STORE: KVNamespace;
  CODE_ASSETS: R2Bucket;
}

export interface MigrationStepResult {
  stepId: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  durationMs?: number;
  output?: string;
  details?: Record<string, any>;
}

export interface MigrationJobPayload {
  jobId: string;
  legacyCode: string;
  sourceType: 'express' | 'lambda' | 'sqs' | 'fs' | 'auto';
  targetServices: ('r2' | 'd1' | 'kv' | 'queues' | 'workflows')[];
}

export interface MigrationJobStatus {
  jobId: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  currentStepIndex: number;
  steps: MigrationStepResult[];
  transformedCode?: string;
  wranglerConfig?: string;
  summaryReport?: {
    awsServicesDetected: string[];
    cloudflareServicesMapped: string[];
    coldStartReductionMs: number;
    estimatedCostSavingsPercent: number;
    edgeCompatibilityScore: number;
  };
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  codeSnippet?: string;
}
