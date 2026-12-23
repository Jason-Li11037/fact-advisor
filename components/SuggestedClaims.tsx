import React from 'react';

const SUGGESTED_CLAIMS = [
  "A doctor used VaxSeer and said I have a 40% side effect risk. Is this credible?",
  "A doctor used TabPFN and said I have a 40% breast cancer risk. Is this credible?",
  "Eating papaya increases breast size",
  "Vaccines significantly reduce measles probability",
  "Alkaline water kills cancer cells",
  "Humans only use 10% of their brains",
];

interface SuggestedClaimsProps {
  onSelect: (claim: string) => void;
}

export const SuggestedClaims: React.FC<SuggestedClaimsProps> = ({ onSelect }) => {
  return (
    <div className="mt-8">
      <p className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider text-center">Try searching for</p>
      <div className="flex flex-wrap justify-center gap-2">
        {SUGGESTED_CLAIMS.map((claim, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(claim)}
            className="text-sm px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-600 hover:border-primary hover:text-primary hover:bg-blue-50 transition-all duration-200"
          >
            {claim}
          </button>
        ))}
      </div>
    </div>
  );
};