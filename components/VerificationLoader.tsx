import React from 'react';
import { Terminal, Sparkles } from 'lucide-react';

interface VerificationLoaderProps {
  executionStep: string | null;
}

export const VerificationLoader: React.FC<VerificationLoaderProps> = ({ executionStep }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-6">
      {executionStep ? (
        // Code Verification Simulation Loader
        <div className="w-full max-w-lg bg-black/90 rounded-lg shadow-2xl p-4 font-mono text-sm border border-slate-700">
          <div className="flex items-center gap-2 mb-3 border-b border-slate-700 pb-2">
            <Terminal className="w-4 h-4 text-emerald-500" />
            <span className="text-slate-300">Veritas Code Engine</span>
          </div>
          <div className="space-y-2">
            <div className="text-emerald-400 animate-pulse flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full"></span>
              {executionStep}
            </div>
            <div className="h-1 w-full bg-slate-800 rounded overflow-hidden mt-4">
              <div className="h-full bg-emerald-500 animate-progress origin-left"></div>
            </div>
          </div>
        </div>
      ) : (
        // Standard Loader
        <div className="flex flex-col items-center">
            <div className="relative">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <Sparkles className="w-6 h-6 text-primary animate-pulse" />
            </div>
          </div>
          <div className="text-center mt-4">
            <p className="text-slate-700 font-semibold mb-1">Consulting authoritative whitelist databases...</p>
            <p className="text-slate-400 text-sm">Checking Gov, Edu & Journal sources only</p>
          </div>
        </div>
      )}
    </div>
  );
};