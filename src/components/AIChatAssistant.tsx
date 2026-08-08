import React, { useState, useRef, useEffect } from 'react';
import { askLlama3MigrationAssistant } from '../lib/migrationEngine';
import { Send, Bot, User, Sparkles, Code2, Zap, ArrowRight, RefreshCw } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const AIChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hello! I am **Cloudflare Relocate AI**, powered by **Workers AI (Llama 3.3 70B Instruct)**.

I am here to guide your migration from legacy AWS & Node.js infrastructure over to Cloudflare Workers, R2, D1, KV, Cloudflare Workflows, and Durable Objects.

Ask me any migration question, or select a topic below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [upgradePreview, setUpgradePreview] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'How do I migrate AWS S3 to Cloudflare R2?',
    'How do I replace AWS DynamoDB with Cloudflare D1?',
    'How do Cloudflare Workflows handle long processing tasks?',
    'What nodejs_compat flags do I need in wrangler.json?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    const loadPreview = async () => {
      try {
        const res = await fetch('/api/upgrade/preview');
        if (res.ok) {
          const data = await res.json() as { summary?: string };
          setUpgradePreview(data.summary || 'The upgrade is live.');
        }
      } catch {
        setUpgradePreview('The upgrade is ready with Pages and realtime-style state support.');
      }
    };

    void loadPreview();
  }, []);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const replyText = await askLlama3MigrationAssistant(
        query,
        messages.map((m) => ({ role: m.role, content: m.content }))
      );

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Apologies, I encountered an issue connecting to Workers AI. Please check your connectivity or try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#14151e] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[720px]">
      
      {/* Header Bar */}
      <div className="p-4 bg-[#191a26] border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-bold text-sm text-white">Migration AI Assistant</h2>
              <span className="text-[10px] font-mono bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-full">
                Llama 3.3 70B (Workers AI)
              </span>
            </div>
            <p className="text-[11px] text-gray-400">Real-time edge advice on refactoring AWS SDK & Node APIs</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs text-gray-400 font-mono">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span>Workers AI Edge Active</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#0d0e14]">
        {upgradePreview && (
          <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 px-3 py-2 text-[11px] text-orange-200">
            <span className="font-semibold">Upgrade preview:</span> {upgradePreview}
          </div>
        )}
        {messages.map((msg) => {
          const isAssistant = msg.role === 'assistant';
          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${isAssistant ? '' : 'flex-row-reverse space-x-reverse'}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isAssistant
                    ? 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md shadow-orange-500/20'
                    : 'bg-gray-700 text-gray-200'
                }`}
              >
                {isAssistant ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed ${
                isAssistant
                  ? 'bg-[#181a26] border border-gray-800 text-gray-200 shadow-md'
                  : 'bg-orange-500 text-white font-medium shadow-md shadow-orange-500/20'
              }`}>
                <div className="whitespace-pre-wrap font-sans">{msg.content}</div>
                <div className={`mt-2 text-[10px] ${isAssistant ? 'text-gray-500' : 'text-orange-200'} text-right font-mono`}>
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-400 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 animate-spin text-orange-400" />
            </div>
            <div className="bg-[#181a26] border border-gray-800 rounded-2xl px-4 py-3 text-xs text-gray-400 flex items-center space-x-2">
              <span>Llama 3.3 on Workers AI is formulating response...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="p-3 bg-[#13141d] border-t border-gray-800/80 flex items-center space-x-2 overflow-x-auto">
        <span className="text-[10px] uppercase font-bold text-gray-500 shrink-0">Quick Prompts:</span>
        {quickPrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(prompt)}
            disabled={isLoading}
            className="px-3 py-1 rounded-full bg-[#1b1c28] hover:bg-orange-500/20 hover:border-orange-500/40 border border-gray-800 text-gray-300 text-[11px] whitespace-nowrap transition-all shrink-0"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-4 bg-[#181925] border-t border-gray-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about AWS S3, DynamoDB, SQS, Express or Workers AI migration..."
            disabled={isLoading}
            className="flex-1 bg-[#0f1017] border border-gray-700/80 focus:border-orange-500 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none transition-all placeholder:text-gray-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-all shadow-md shadow-orange-500/20 disabled:opacity-50 flex items-center space-x-1.5 shrink-0"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

    </div>
  );
};
