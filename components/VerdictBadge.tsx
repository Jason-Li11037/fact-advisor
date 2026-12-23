import React from 'react';
import { VerdictType } from '../types';
import { CheckCircle2, XCircle, AlertTriangle, HelpCircle, MessageCircle } from 'lucide-react';

interface VerdictBadgeProps {
  verdict: VerdictType;
}

export const VerdictBadge: React.FC<VerdictBadgeProps> = ({ verdict }) => {
  const getConfig = () => {
    switch (verdict) {
      case VerdictType.TRUE:
        return {
          color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          icon: <CheckCircle2 className="w-6 h-6 mr-2" />,
          label: 'True',
          description: 'The claim is supported by conclusive evidence.'
        };
      case VerdictType.FALSE:
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: <XCircle className="w-6 h-6 mr-2" />,
          label: 'False',
          description: 'Evidence directly refutes this claim.'
        };
      case VerdictType.MISLEADING:
        return {
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          icon: <AlertTriangle className="w-6 h-6 mr-2" />,
          label: 'Misleading',
          description: 'Contains factual elements but is taken out of context or distorted.'
        };
      case VerdictType.UNPROVEN:
        return {
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: <HelpCircle className="w-6 h-6 mr-2" />,
          label: 'Unproven',
          description: 'There is currently insufficient evidence to prove or disprove this.'
        };
      case VerdictType.OPINION:
        return {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: <MessageCircle className="w-6 h-6 mr-2" />,
          label: 'Opinion',
          description: 'This is a subjective opinion rather than an objective fact.'
        };
      default:
        return {
          color: 'bg-slate-100 text-slate-800 border-slate-200',
          icon: <HelpCircle className="w-6 h-6 mr-2" />,
          label: 'Unknown',
          description: 'Conclusion cannot be determined.'
        };
    }
  };

  const config = getConfig();

  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-xl border ${config.color} mb-6 shadow-sm transition-all duration-300`}>
      <div className="flex items-center mb-2">
        {config.icon}
        <span className="text-2xl font-bold tracking-tight">{config.label}</span>
      </div>
      <p className="text-sm opacity-90 font-medium">{config.description}</p>
    </div>
  );
};