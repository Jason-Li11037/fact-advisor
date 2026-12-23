import React from 'react';
import { Source } from '../types';
import { ExternalLink, BookOpen } from 'lucide-react';

interface SourceListProps {
  sources: Source[];
}

export const SourceList: React.FC<SourceListProps> = ({ sources }) => {
  if (sources.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center mb-4">
        <BookOpen className="w-4 h-4 mr-2 text-primary" />
        Verified Reference Sources
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {sources.map((source, index) => (
          <a
            key={index}
            href={source.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start p-3 rounded-lg bg-white border border-gray-200 hover:border-primary/50 hover:shadow-sm transition-all group"
          >
            <ExternalLink className="w-4 h-4 text-gray-400 mt-0.5 mr-2 flex-shrink-0 group-hover:text-primary" />
            <span className="text-sm text-gray-700 font-medium line-clamp-2 group-hover:text-primary">
              {source.title || source.uri}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};