import React from 'react';
import { Tag, AlertCircle, CheckCircle } from 'lucide-react';

export default function LexicalFlagging({ headline = '', triggerWords = [], status = 'Reliable' }) {
  if (!headline) return null;

  // Function to highlight trigger words in the headline text
  const renderHighlightedHeadline = () => {
    if (!triggerWords || triggerWords.length === 0) {
      return (
        <p className="text-base sm:text-lg text-slate-800 font-medium leading-relaxed">
          {headline}
        </p>
      );
    }

    // Sort trigger words by length descending to match longer phrases first
    const sortedTriggers = [...triggerWords].sort((a, b) => b.length - a.length);

    // Escape regex characters
    const escapeRegex = (str) => str.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    
    // Create regex matching any trigger word
    const pattern = new RegExp(`(${sortedTriggers.map(escapeRegex).join('|')})`, 'gi');
    
    // Split headline into segments
    const parts = headline.split(pattern);

    return (
      <p className="text-base sm:text-lg text-slate-800 font-medium leading-relaxed">
        {parts.map((part, index) => {
          const isTrigger = sortedTriggers.some(
            (tw) => tw.toLowerCase() === part.toLowerCase()
          );

          if (isTrigger) {
            return (
              <mark
                key={index}
                className="bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-md border border-red-200 shadow-xs mx-0.5 inline-block transition-transform duration-200 hover:scale-105"
                title="Identified clickbait trigger marker"
              >
                {part}
              </mark>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </p>
    );
  };

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Tag className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
              Lexical Breakdown &amp; Flagging
            </h3>
          </div>
          {triggerWords.length > 0 ? (
            <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
              <AlertCircle className="w-3.5 h-3.5 mr-1" />
              {triggerWords.length} Flagged {triggerWords.length === 1 ? 'Pattern' : 'Patterns'}
            </span>
          ) : (
            <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle className="w-3.5 h-3.5 mr-1" />
              Clean Lexicon
            </span>
          )}
        </div>

        {/* Highlighted text container */}
        <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200/80 mb-6">
          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-2">
            Analyzed Text
          </span>
          {renderHighlightedHeadline()}
        </div>
      </div>

      {/* Identified Trigger Word Badges */}
      <div>
        <div className="border-t border-slate-100 pt-4">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2.5">
            Key Drivers Contributing to Score:
          </span>
          {triggerWords.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {triggerWords.map((word, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-2" />
                  "{word}"
                </span>
              ))}
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-100 text-xs text-emerald-700 font-medium">
              No sensational trigger keywords or clickbait phrases detected. Headline maintains neutral, journalistic syntax.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
