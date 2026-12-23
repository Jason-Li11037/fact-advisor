import React from 'react';
import { Search, Loader2, Link2, Book } from 'lucide-react';

interface SearchInputProps {
  query: string;
  setQuery: (val: string) => void;
  contextSource: string;
  setContextSource: (val: string) => void;
  isLoading: boolean;
  onSearch: () => void;
  showSourceInput: boolean;
  setShowSourceInput: (val: boolean) => void;
  inputRef: React.RefObject<HTMLTextAreaElement>;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  query,
  setQuery,
  contextSource,
  setContextSource,
  isLoading,
  onSearch,
  showSourceInput,
  setShowSourceInput,
  inputRef
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSearch();
    }
  };

  return (
    <div className={`relative group ${isLoading ? 'opacity-70 pointer-events-none' : ''}`}>
      <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>
      <div className="relative bg-white rounded-xl shadow-xl ring-1 ring-slate-900/5 overflow-hidden">
        <textarea
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter a claim to verify, e.g., 'Vaccines cause autism' or 'TabPFN algorithm accuracy'..."
          className="w-full bg-transparent border-0 rounded-t-xl p-4 md:p-6 text-lg text-slate-900 placeholder:text-slate-400 focus:ring-0 focus:outline-none resize-none min-h-[100px]"
        />
        
        <div className="px-4 md:px-6 bg-slate-50/50">
          {!showSourceInput && !contextSource ? (
            <button 
              onClick={() => setShowSourceInput(true)}
              className="text-sm text-primary flex items-center gap-1 hover:underline py-2"
            >
              <Link2 className="w-3 h-3" />
              Add Source/Context (e.g., Book title, Expert name)
            </button>
          ) : (
            <div className="py-2 animate-in fade-in slide-in-from-top-1">
              <label className="text-xs font-semibold text-slate-500 mb-1 block flex items-center gap-1">
                <Book className="w-3 h-3" />
                Source Context (Optional)
              </label>
              <input
                type="text"
                value={contextSource}
                onChange={(e) => setContextSource(e.target.value)}
                placeholder="e.g., Page 20 of 'The Encyclopedia' / Dr. Smith in a TV interview..."
                className="w-full text-sm p-2 rounded border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
              />
            </div>
          )}
        </div>

        <div className="flex justify-between items-center px-4 pb-4 md:px-6 md:pb-6 pt-3 bg-white">
          <span className="text-xs text-slate-400 hidden sm:block">Press Enter to search, Shift + Enter for new line</span>
          <button
            onClick={onSearch}
            disabled={isLoading || !query.trim()}
            className={`flex items-center justify-center space-x-2 px-6 py-2.5 rounded-lg font-medium transition-all duration-200 
              ${isLoading || !query.trim() 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-primary text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 active:transform active:scale-95'
              }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                <span>Start Check</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};