import React, { useState } from 'react';
import { Header } from './components/Header';
import { MigrationStudio } from './components/MigrationStudio';
import { AIChatAssistant } from './components/AIChatAssistant';
import { RoiCalculator } from './components/RoiCalculator';
import { ArchitectureProofModal } from './components/ArchitectureProofModal';
import { Sparkles, Workflow, Cpu, Database, CheckCircle2, ShieldCheck, ExternalLink } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<'studio' | 'chat' | 'roi'>('studio');
  const [isProofModalOpen, setIsProofModalOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-[#0b0c10] text-gray-100 flex flex-col selection:bg-orange-500/30 selection:text-orange-300">
      
      {/* Top Header Navigation */}
      <Header
        onOpenProofModal={() => setIsProofModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 space-y-6">
        
        {/* Architectural Highlight Banner */}
        <div className="bg-gradient-to-r from-orange-950/40 via-[#151622] to-amber-950/30 border border-orange-500/30 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30 shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-xs text-white">Cloudflare Fast-Track AI Candidate Submission</span>
                <span className="text-[10px] font-mono bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full font-semibold">
                  All Required Components Included
                </span>
              </div>
              <p className="text-xs text-gray-300 mt-0.5">
                Built with <strong>Workers AI (Llama 3.3)</strong>, <strong>Cloudflare Workflows</strong>, <strong>Durable Objects</strong>, and <strong>Interactive Chat</strong> to eliminate AWS migration friction.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsProofModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/40 text-xs font-semibold transition-all shrink-0 flex items-center space-x-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-orange-400" />
            <span>Read Architectural Rationale</span>
          </button>
        </div>

        {/* Tab Switcher Rendering */}
        {activeTab === 'studio' && <MigrationStudio />}
        {activeTab === 'chat' && <AIChatAssistant />}
        {activeTab === 'roi' && <RoiCalculator />}

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800/80 bg-[#0d0e14] py-6 px-4 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-gray-300">Cloudflare Relocate AI</span>
            <span>— AWS to Cloudflare Worker Assistant</span>
          </div>
          <div className="flex items-center space-x-4 font-mono text-[11px] text-gray-400">
            <span>LLM: Llama 3.3 (Workers AI)</span>
            <span>•</span>
            <span>Workflows: cloudflare:workflows</span>
            <span>•</span>
            <span>Durable Objects: MigrationSessionDO</span>
          </div>
        </div>
      </footer>

      {/* Candidate Architecture Defense Modal */}
      <ArchitectureProofModal
        isOpen={isProofModalOpen}
        onClose={() => setIsProofModalOpen(false)}
      />

    </div>
  );
}

export default App;
