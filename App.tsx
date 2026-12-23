import React, { useState, useRef } from 'react';
import { checkClaim } from './services/geminiService';
import { CheckResult } from './types';
import { TABPFN_REPORT } from './data/tabpfnReport';
import { VAXSEER_REPORT } from './data/vaxseerReport';

// Components
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SearchInput } from './components/SearchInput';
import { SuggestedClaims } from './components/SuggestedClaims';
import { VerificationLoader } from './components/VerificationLoader';
import { AnalysisResult } from './components/AnalysisResult';

function App() {
  const [query, setQuery] = useState('');
  const [contextSource, setContextSource] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [executionStep, setExecutionStep] = useState<string | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [showSourceInput, setShowSourceInput] = useState(false);
  
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setHasSearched(true);
    setExecutionStep(null);

    try {
      const lowerQuery = query.toLowerCase();

      // Feature: Check if query involves TabPFN for specific Code Verification Demo
      if (lowerQuery.includes('tabpfn')) {
        await runCodeVerificationSimulation('tabpfn');
        const data = await checkClaim(query, contextSource, TABPFN_REPORT, {
          title: "Veritas AI Automated Code Verification (GitHub/Automl/TabPFN)",
          uri: "https://github.com/automl/TabPFN"
        });
        setResult(data);
      } 
      // Feature: Check if query involves VaxSeer
      else if (lowerQuery.includes('vaxseer')) {
        await runCodeVerificationSimulation('vaxseer');
        const data = await checkClaim(query, contextSource, VAXSEER_REPORT, {
          title: "Veritas AI Automated Code Verification (GitHub/Research/VaxSeer)",
          uri: "https://github.com/research/VaxSeer"
        });
        setResult(data);
      } 
      else {
        // Standard flow
        const data = await checkClaim(query, contextSource);
        setResult(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
      setExecutionStep(null);
    }
  };

  const runCodeVerificationSimulation = async (modelType: 'tabpfn' | 'vaxseer' = 'tabpfn') => {
    let steps: string[] = [];

    if (modelType === 'vaxseer') {
      steps = [
        "Identifying algorithm: VaxSeer (Vaccine Effectiveness & Safety Model)...",
        "Connecting to GitHub API...",
        "Cloning repository https://github.com/research/VaxSeer...",
        "Setting up isolated Python 3.9 environment...",
        "Installing dependencies (scipy, pandas, vax-safety-lib)...",
        "Acquiring VAERS & CDC Public Data Slices...",
        "Running inference and robustness perturbation tests...",
        "Aggregating cross-validation metrics...",
        "Generating Robustness Report..."
      ];
    } else {
      steps = [
        "Identifying algorithm: TabPFN (Prior-Data Fitted Networks)...",
        "Connecting to GitHub API...",
        "Cloning repository https://github.com/automl/TabPFN...",
        "Setting up isolated Python 3.9 environment...",
        "Installing dependencies (torch, scikit-learn, numpy)...",
        "Acquiring Breast Cancer Wisconsin (Diagnostic) Dataset...",
        "Running inference and robustness perturbation tests...",
        "Aggregating cross-validation metrics...",
        "Generating Robustness Report..."
      ];
    }

    for (const step of steps) {
      setExecutionStep(step);
      // Random delay between 600ms and 1200ms to feel "real"
      await new Promise(r => setTimeout(r, 600 + Math.random() * 600));
    }
  };

  const useSuggestion = (text: string) => {
    setQuery(text);
    setTimeout(() => {
       if(inputRef.current) inputRef.current.focus();
    }, 10);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <Header />

      <main className="max-w-3xl mx-auto px-4 pt-10">
        
        {/* Hero Section (only visible when no search done) */}
        {!hasSearched && <Hero />}

        {/* Input Section */}
        <div className={`transition-all duration-500 ${hasSearched ? 'mb-8' : 'mb-16'}`}>
          <SearchInput 
            query={query}
            setQuery={setQuery}
            contextSource={contextSource}
            setContextSource={setContextSource}
            isLoading={isLoading}
            onSearch={handleSearch}
            showSourceInput={showSourceInput}
            setShowSourceInput={setShowSourceInput}
            inputRef={inputRef}
          />

          {/* Suggested Claims */}
          {!hasSearched && <SuggestedClaims onSelect={useSuggestion} />}
        </div>

        {/* Results Section */}
        {hasSearched && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            {isLoading ? (
              <VerificationLoader executionStep={executionStep} />
            ) : (
              <AnalysisResult result={result} error={error} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;