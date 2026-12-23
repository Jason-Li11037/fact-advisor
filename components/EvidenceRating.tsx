import React from 'react';
import { EvidenceStrength } from '../types';
import { ShieldCheck, ShieldAlert, ShieldX, ShieldQuestion } from 'lucide-react';

interface EvidenceRatingProps {
  strength: EvidenceStrength;
  reasoning: string;
}

export const EvidenceRating: React.FC<EvidenceRatingProps> = ({ strength, reasoning }) => {
  const getConfig = () => {
    switch (strength) {
      case EvidenceStrength.STRONG_SUPPORT:
        return {
          bg: 'bg-emerald-50',
          border: 'border-emerald-200',
          text: 'text-emerald-800',
          barColor: 'bg-emerald-500',
          width: 'w-full',
          label: 'Strong Evidence Support',
          icon: <ShieldCheck className="w-5 h-5" />
        };
      case EvidenceStrength.PARTIAL_SUPPORT:
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          barColor: 'bg-yellow-500',
          width: 'w-1/2',
          label: 'Partial Evidence Support',
          icon: <ShieldQuestion className="w-5 h-5" />
        };
      case EvidenceStrength.INSUFFICIENT:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-700',
          barColor: 'bg-gray-400',
          width: 'w-1/4',
          label: 'Insufficient Evidence',
          icon: <ShieldAlert className="w-5 h-5" />
        };
      case EvidenceStrength.REFUTED:
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          barColor: 'bg-red-500',
          width: 'w-full',
          label: 'Refuted by Evidence',
          icon: <ShieldX className="w-5 h-5" />
        };
      default:
        return {
          bg: 'bg-slate-50',
          border: 'border-slate-200',
          text: 'text-slate-700',
          barColor: 'bg-slate-300',
          width: 'w-0',
          label: 'Evaluating',
          icon: <ShieldQuestion className="w-5 h-5" />
        };
    }
  };

  const config = getConfig();

  return (
    <div className={`rounded-lg border ${config.border} ${config.bg} p-4 mb-6`}>
      <div className="flex items-center justify-between mb-2">
        <div className={`flex items-center gap-2 font-bold ${config.text}`}>
          {config.icon}
          <span>{config.label}</span>
        </div>
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-white/50 border border-black/5 text-slate-500">
          Sources: Whitelist Only
        </span>
      </div>
      
      {/* Strength Bar */}
      <div className="h-2 w-full bg-black/5 rounded-full mb-3 overflow-hidden">
        <div className={`h-full ${config.barColor} rounded-full transition-all duration-1000`} style={{ width: config.width }}></div>
      </div>

      <p className={`text-sm ${config.text} opacity-90 leading-relaxed`}>
        <span className="font-semibold">Rating Reasoning: </span>
        {reasoning}
      </p>
    </div>
  );
};