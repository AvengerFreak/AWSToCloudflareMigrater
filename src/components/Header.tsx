import React from 'react';
import { Cpu, Workflow, Database, ShieldCheck, Sparkles, BookOpen } from 'lucide-react';

interface HeaderProps {
  onOpenProofModal: () => void;
  activeTab: 'studio' | 'chat' | 'roi';
  setActiveTab: (tab: 'studio' | 'chat' | 'roi') => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenProofModal, activeTab, setActiveTab }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0f1015]/90 backdrop-blur-md border-b border-gray-800 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 via-amber-500 to-yellow-400 p-0.5 shadow-lg shadow-orange-500/20">
            <div className="w-full h-full bg-[#121318] rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-orange-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-lg text-white tracking-tight">Cloudflare Relocate AI</h1>
              <span className="text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20">
                Assessment Fast-Track
              </span>
            </div>
            <p className="text-xs text-gray-400">AWS / Node.js ➔ Cloudflare Workers AI Migration Assistant</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-[#171821] p-1 rounded-xl border border-gray-800/80">
          <button
            onClick={() => setActiveTab('studio')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center space-x-2 ${
              activeTab === 'studio'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20 font-semibold'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            <span>Migration Studio</span>
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center space-x-2 ${
              activeTab === 'chat'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20 font-semibold'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Llama 3.3 AI Chat</span>
          </button>
          <button
            onClick={() => setActiveTab('roi')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center space-x-2 ${
              activeTab === 'roi'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20 font-semibold'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Edge ROI Calculator</span>
          </button>
        </div>

        {/* Stack Badges & Architectural Defense CTA */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenProofModal}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-gradient-to-r from-orange-500/20 to-amber-500/20 text-orange-300 border border-orange-500/30 hover:border-orange-400 transition-all shadow-sm group"
          >
            <BookOpen className="w-3.5 h-3.5 text-orange-400 group-hover:scale-110 transition-transform" />
            <span>Architecture Rationale & Defense</span>
          </button>
        </div>

      </div>
    </header>
  );
};
