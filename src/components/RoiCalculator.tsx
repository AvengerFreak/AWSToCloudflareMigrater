import React, { useState } from 'react';
import { DollarSign, Zap, TrendingDown, Server, ShieldCheck, CheckCircle2, ArrowDownRight } from 'lucide-react';

export const RoiCalculator: React.FC = () => {
  const [requestsMillions, setRequestsMillions] = useState<number>(50); // 50M requests/mo
  const [storageGb, setStorageGb] = useState<number>(500); // 500 GB storage
  const [egressGb, setEgressGb] = useState<number>(2000); // 2000 GB egress/mo

  // AWS Cost Calculations (Rough Estimates)
  // AWS Lambda: $0.20 per 1M requests + duration
  // AWS S3: $0.023/GB storage + $0.09/GB egress fee
  // AWS DynamoDB: $1.25 per WCU/RCU base + storage
  const awsLambdaCost = requestsMillions * 0.20 + (requestsMillions * 0.15);
  const awsS3StorageCost = storageGb * 0.023;
  const awsS3EgressCost = egressGb * 0.09; // AWS infamous egress fee
  const awsTotal = Math.round(awsLambdaCost + awsS3StorageCost + awsS3EgressCost + 25);

  // Cloudflare Cost Calculations
  // Workers Paid: $5/mo base (includes 10M req) + $0.30 per 1M req above 10M
  // R2: $0.015/GB storage + $0.00 ZERO EGRESS FEE!
  // D1: Included generous quotas
  const cfWorkersCost = 5 + Math.max(0, (requestsMillions - 10) * 0.30);
  const cfR2StorageCost = storageGb * 0.015;
  const cfEgressCost = 0; // Cloudflare ZERO EGRESS!
  const cfTotal = Math.round(cfWorkersCost + cfR2StorageCost + cfEgressCost);

  const totalSavingsMonth = Math.max(0, awsTotal - cfTotal);
  const savingsPercent = awsTotal > 0 ? Math.round((totalSavingsMonth / awsTotal) * 100) : 0;

  return (
    <div className="bg-[#14151e] border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="font-bold text-lg text-white">AWS vs Cloudflare Edge ROI Calculator</h2>
            <span className="text-[10px] font-mono bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full font-semibold">
              Zero Egress Savings
            </span>
          </div>
          <p className="text-xs text-gray-400">Interactively project monthly savings & performance gains when migrating to Cloudflare Workers & R2</p>
        </div>

        <div className="bg-[#1b1d2a] p-3 rounded-xl border border-gray-800 flex items-center space-x-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block">Est. Monthly Savings</span>
            <span className="text-xl font-extrabold text-green-400 font-mono">${totalSavingsMonth.toLocaleString()}/mo</span>
          </div>
          <div className="h-8 w-px bg-gray-800"></div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block">Cost Reduction</span>
            <span className="text-xl font-extrabold text-orange-400 font-mono">{savingsPercent}%</span>
          </div>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#0e0f16] p-5 rounded-xl border border-gray-800">
        
        {/* Slider 1: Requests */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-300">Monthly API Requests</span>
            <span className="font-mono text-orange-400 font-bold">{requestsMillions}M reqs</span>
          </div>
          <input
            type="range"
            min="1"
            max="500"
            value={requestsMillions}
            onChange={(e) => setRequestsMillions(Number(e.target.value))}
            className="w-full accent-orange-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-gray-500">
            <span>1M</span>
            <span>250M</span>
            <span>500M</span>
          </div>
        </div>

        {/* Slider 2: Object Storage */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-300">Object Storage Volume</span>
            <span className="font-mono text-amber-400 font-bold">{storageGb} GB</span>
          </div>
          <input
            type="range"
            min="50"
            max="10000"
            step="50"
            value={storageGb}
            onChange={(e) => setStorageGb(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-gray-500">
            <span>50GB</span>
            <span>5TB</span>
            <span>10TB</span>
          </div>
        </div>

        {/* Slider 3: Egress Data */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-300">Monthly Egress Traffic</span>
            <span className="font-mono text-yellow-400 font-bold">{egressGb} GB</span>
          </div>
          <input
            type="range"
            min="10"
            max="20000"
            step="100"
            value={egressGb}
            onChange={(e) => setEgressGb(Number(e.target.value))}
            className="w-full accent-yellow-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-gray-500">
            <span>10GB</span>
            <span>10TB</span>
            <span>20TB</span>
          </div>
        </div>

      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Legacy AWS Bill Breakdown */}
        <div className="bg-[#171824] border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center space-x-2">
              <Server className="w-4 h-4 text-red-400" />
              <h3 className="font-bold text-sm text-white">Legacy AWS Stack Cost</h3>
            </div>
            <span className="font-mono font-bold text-base text-red-400">${awsTotal}/mo</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-gray-400">
              <span>AWS Lambda Execution (Requests + Duration)</span>
              <span className="font-mono text-gray-200">${Math.round(awsLambdaCost)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>AWS S3 Standard Storage ({storageGb} GB)</span>
              <span className="font-mono text-gray-200">${awsS3StorageCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-red-400 font-semibold bg-red-500/10 p-2 rounded border border-red-500/20">
              <span>AWS Egress Fees ($0.09/GB fee)</span>
              <span className="font-mono">${awsS3EgressCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>AWS DynamoDB + CloudWatch Baseline</span>
              <span className="font-mono text-gray-200">$25.00</span>
            </div>
          </div>

          <div className="p-3 bg-red-950/30 border border-red-900/40 rounded-lg text-[11px] text-red-300">
            ⚠️ <strong>AWS Pain Points</strong>: Punitive egress pricing, cold starts up to 500ms on VPC Lambda functions, multi-region replication setup friction.
          </div>
        </div>

        {/* Cloudflare Stack Cost Breakdown */}
        <div className="bg-[#171824] border border-orange-500/40 rounded-xl p-5 space-y-4 shadow-lg shadow-orange-500/10">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-orange-400" />
              <h3 className="font-bold text-sm text-white">Migrated Cloudflare Stack</h3>
            </div>
            <span className="font-mono font-bold text-base text-green-400">${cfTotal}/mo</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-gray-400">
              <span>Cloudflare Workers ({requestsMillions}M reqs)</span>
              <span className="font-mono text-gray-200">${Math.round(cfWorkersCost)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Cloudflare R2 Storage ({storageGb} GB)</span>
              <span className="font-mono text-gray-200">${cfR2StorageCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-green-400 font-bold bg-green-500/10 p-2 rounded border border-green-500/20">
              <span>Cloudflare Egress Fees (Zero Egress Guarantee)</span>
              <span className="font-mono">$0.00 FREE</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Cloudflare D1 & KV Included Quota</span>
              <span className="font-mono text-gray-200">$0.00</span>
            </div>
          </div>

          <div className="p-3 bg-green-950/30 border border-green-900/40 rounded-lg text-[11px] text-green-300">
            ⚡ <strong>Cloudflare Advantage</strong>: Zero egress fees, ~0ms V8 isolate cold starts across 300+ Cities globally, native Workers AI integration.
          </div>
        </div>

      </div>

    </div>
  );
};
