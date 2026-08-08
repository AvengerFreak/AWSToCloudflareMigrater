import React, { useState } from 'react';
import { LEGACY_PRESETS, LegacyPreset } from '../data/presets';
import { auditLegacyCode, generateWranglerConfig } from '../lib/migrationEngine';
import { Play, CheckCircle2, Clock, Code2, FileCode, Copy, Check, Download, AlertTriangle, ArrowRight, Zap, RefreshCw } from 'lucide-react';

export const MigrationStudio: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState<LegacyPreset>(LEGACY_PRESETS[0]);
  const [inputCode, setInputCode] = useState<string>(LEGACY_PRESETS[0].legacyCode);
  const [activeTab, setActiveTab] = useState<'code' | 'wrangler' | 'audit'>('code');
  const [copied, setCopied] = useState<boolean>(false);
  const [isRunningWorkflow, setIsRunningWorkflow] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [migratedCode, setMigratedCode] = useState<string>(LEGACY_PRESETS[0].migratedCode);
  const [wranglerConfig, setWranglerConfig] = useState<string>(LEGACY_PRESETS[0].wranglerConfig);

  const workflowSteps = [
    { id: 1, name: 'Audit & AST Scan', desc: 'Parsing AWS SDK, Express routes & Node.js built-ins' },
    { id: 2, name: 'Cloudflare Mapping', desc: 'Resolving AWS S3/DynamoDB -> R2/D1/KV primitives' },
    { id: 3, name: 'Workers AI Transformation', desc: 'Refactoring code via Llama 3.3 for V8 Worker isolates' },
    { id: 4, name: 'Wrangler Config Generator', desc: 'Auto-generating wrangler.json with required bindings' },
    { id: 5, name: 'Edge Compatibility Verification', desc: 'Validating zero cold-start & egress cost savings' },
  ];

  const handleSelectPreset = (preset: LegacyPreset) => {
    setSelectedPreset(preset);
    setInputCode(preset.legacyCode);
    setMigratedCode(preset.migratedCode);
    setWranglerConfig(preset.wranglerConfig);
    setCurrentStepIndex(0);
    setIsRunningWorkflow(false);
  };

  const handleRunMigrationWorkflow = () => {
    setIsRunningWorkflow(true);
    setCurrentStepIndex(1);

    // Simulate real-time Cloudflare Workflow execution steps
    setTimeout(() => setCurrentStepIndex(2), 600);
    setTimeout(() => setCurrentStepIndex(3), 1300);
    setTimeout(() => {
      // Dynamic audit and generation
      const dynamicConfig = generateWranglerConfig(inputCode);
      setWranglerConfig(dynamicConfig);
      setCurrentStepIndex(4);
    }, 2100);
    setTimeout(() => {
      setCurrentStepIndex(5);
      setIsRunningWorkflow(false);
    }, 2800);
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const auditReport = auditLegacyCode(inputCode);

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Presets Selector */}
      <div className="bg-[#14151e] border border-gray-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <span>Select Legacy AWS / Node.js Application Preset</span>
              <span className="text-[10px] bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-full font-mono">
                1-Click Migration
              </span>
            </h2>
            <p className="text-xs text-gray-400">Choose a real-world AWS pattern or paste your own code into the editor below</p>
          </div>

          <button
            onClick={handleRunMigrationWorkflow}
            disabled={isRunningWorkflow}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold text-xs transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center space-x-2 disabled:opacity-50 shrink-0"
          >
            {isRunningWorkflow ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Running Cloudflare Workflow...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Trigger Cloudflare Migration Workflow</span>
              </>
            )}
          </button>
        </div>

        {/* Preset Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LEGACY_PRESETS.map((preset) => {
            const isSelected = selectedPreset.id === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`p-3.5 rounded-xl text-left border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-orange-500/10 border-orange-500/50 shadow-md shadow-orange-500/10'
                    : 'bg-[#191a26] border-gray-800 hover:border-gray-700 hover:bg-[#1d1e2c]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                      {preset.category}
                    </span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-orange-400" />}
                  </div>
                  <h3 className="font-semibold text-xs text-white mb-1">{preset.name}</h3>
                  <p className="text-[11px] text-gray-400 line-clamp-2">{preset.description}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-gray-800/80 flex items-center justify-between text-[10px] text-gray-400">
                  <span>{preset.awsServices[0]}</span>
                  <ArrowRight className="w-3 h-3 text-orange-400" />
                  <span className="text-orange-300 font-semibold">{preset.cloudflareEquivalents[0]}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Cloudflare Workflow Progress Stepper */}
      <div className="bg-[#14151e] border border-gray-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-orange-400" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-white">
              Cloudflare Workflow Pipeline Execution
            </h3>
          </div>
          <span className="text-xs font-mono text-gray-400">
            Status: {currentStepIndex === 5 ? 'Completed (5/5)' : isRunningWorkflow ? `Executing Step ${currentStepIndex}/5` : 'Ready'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {workflowSteps.map((step) => {
            const isDone = currentStepIndex >= step.id;
            const isCurrent = currentStepIndex === step.id && isRunningWorkflow;

            return (
              <div
                key={step.id}
                className={`p-3 rounded-xl border transition-all ${
                  isDone
                    ? 'bg-orange-500/10 border-orange-500/40 text-white'
                    : isCurrent
                    ? 'bg-amber-500/10 border-amber-500/50 text-white animate-pulse'
                    : 'bg-[#181924] border-gray-800/80 text-gray-500'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    isDone ? 'bg-orange-500 text-white' : 'bg-gray-800 text-gray-400'
                  }`}>
                    {step.id}
                  </span>
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-orange-400" />
                  ) : isCurrent ? (
                    <Clock className="w-4 h-4 text-amber-400 animate-spin" />
                  ) : null}
                </div>
                <h4 className="font-semibold text-xs mb-0.5">{step.name}</h4>
                <p className="text-[10px] text-gray-400 leading-tight">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Workspace: Code Diffs & Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Legacy AWS Code Input */}
        <div className="bg-[#14151e] border border-gray-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
          <div className="p-4 bg-[#191a26] border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Code2 className="w-4 h-4 text-gray-400" />
              <span className="font-semibold text-xs text-white">Legacy AWS / Node.js Source Code</span>
            </div>
            <span className="text-[10px] font-mono text-gray-400 bg-gray-800/80 px-2 py-0.5 rounded">
              AWS SDK v2/v3 + Node.js
            </span>
          </div>

          <div className="p-4 flex-1 bg-[#0d0e14]">
            <textarea
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="Paste your legacy AWS / Node.js application code here..."
              className="w-full h-[420px] bg-transparent text-gray-200 font-mono text-xs focus:outline-none resize-none leading-relaxed"
              spellCheck={false}
            />
          </div>

          {/* Audit summary pill */}
          <div className="p-3 bg-[#171824] border-t border-gray-800 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 text-orange-400">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="text-[11px]">Detected: {auditReport.awsServices.join(', ')}</span>
            </div>
            <span className="text-[11px] text-gray-400 font-mono">
              Cold Start Impact: {selectedPreset.coldStartGain}
            </span>
          </div>
        </div>

        {/* Right Column: Migrated Cloudflare Code & Wrangler Config Output */}
        <div className="bg-[#14151e] border border-gray-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
          
          {/* Header Tabs */}
          <div className="p-3 bg-[#191a26] border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveTab('code')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  activeTab === 'code'
                    ? 'bg-orange-500 text-white font-semibold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Cloudflare Worker Code</span>
              </button>
              <button
                onClick={() => setActiveTab('wrangler')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  activeTab === 'wrangler'
                    ? 'bg-orange-500 text-white font-semibold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>wrangler.json</span>
              </button>
              <button
                onClick={() => setActiveTab('audit')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  activeTab === 'audit'
                    ? 'bg-orange-500 text-white font-semibold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Audit Insights</span>
              </button>
            </div>

            <button
              onClick={() => handleCopyCode(activeTab === 'wrangler' ? wranglerConfig : migratedCode)}
              className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium transition-all flex items-center space-x-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4 flex-1 bg-[#0d0e14] overflow-auto h-[420px]">
            {activeTab === 'code' && (
              <pre className="text-orange-300/90 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                {migratedCode}
              </pre>
            )}

            {activeTab === 'wrangler' && (
              <pre className="text-amber-300 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                {wranglerConfig}
              </pre>
            )}

            {activeTab === 'audit' && (
              <div className="space-y-4 text-xs text-gray-300">
                <div className="p-3 rounded-xl bg-[#171926] border border-gray-800 space-y-1">
                  <span className="font-bold text-orange-400 uppercase tracking-wider text-[10px]">
                    Refactoring Actions Taken
                  </span>
                  <ul className="space-y-1 mt-1 text-gray-300">
                    {auditReport.refactoringTasks.map((task, i) => (
                      <li key={i} className="flex items-center space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-[#171926] border border-gray-800 space-y-1">
                  <span className="font-bold text-amber-400 uppercase tracking-wider text-[10px]">
                    Edge Performance & Cost Impact
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs mt-1">
                    <div className="p-2 rounded bg-gray-900 border border-gray-800">
                      <span className="text-gray-400 block text-[10px]">Estimated Cost Savings</span>
                      <span className="font-bold text-green-400 text-sm">{selectedPreset.costSavingsPercent}% Savings</span>
                    </div>
                    <div className="p-2 rounded bg-gray-900 border border-gray-800">
                      <span className="text-gray-400 block text-[10px]">Cold-Start Overhead</span>
                      <span className="font-bold text-orange-400 text-sm">~0ms Cold Start</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Badge */}
          <div className="p-3 bg-[#171824] border-t border-gray-800 flex items-center justify-between text-xs">
            <span className="text-gray-400">Target Framework: Hono / Cloudflare ES Modules</span>
            <span className="text-green-400 font-mono flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Ready for Wrangler Deploy</span>
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};
