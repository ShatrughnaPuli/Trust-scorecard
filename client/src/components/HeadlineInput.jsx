import React from 'react';
import { Send, Sparkles, X, Flame, CheckCircle, ArrowRight, Zap, RefreshCw } from 'lucide-react';

const SAMPLE_HEADLINES = [
  {
    category: 'Viral Clickbait',
    type: 'clickbait',
    label: 'Red Carpet Video',
    text: "You Won't Believe What This Celebrity Did at the Red Carpet! Shocking Video Inside!"
  },
  {
    category: 'Sensational Panic',
    type: 'clickbait',
    label: 'Medical Miracle',
    text: "This Simple Trick Melts Belly Fat Overnight – Doctors Are Terrified!"
  },
  {
    category: 'Reliable Journalism',
    type: 'reliable',
    label: 'Central Banking',
    text: "Federal Reserve Keeps Benchmark Interest Rate Steady Amid Inflation Trends"
  },
  {
    category: 'Scientific Research',
    type: 'reliable',
    label: 'NASA Mars Mission',
    text: "NASA's Mars Rover Collects New Rock Samples in Jezero Crater for Analysis"
  },
  {
    category: 'Sensational Loophole',
    type: 'clickbait',
    label: 'Dark Food Secrets',
    text: "10 Shocking Secrets Airlines Don't Want You to Know! (Number 7 Will Blow Your Mind!)"
  }
];

export default function HeadlineInput({ headline, setHeadline, onAnalyze, isLoading }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (headline.trim() && !isLoading) {
      onAnalyze(headline);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 mb-8 transition-all duration-300 relative overflow-hidden">
      {/* Decorative top gradient stripe */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

      <div className="flex items-center justify-between mb-3">
        <label htmlFor="headline-input" className="text-sm font-bold text-slate-800 flex items-center space-x-2">
          <Zap className="w-4 h-4 text-indigo-600" />
          <span>Headline Analysis Studio</span>
        </label>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${headline.length > 120 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
          {headline.length} chars
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            id="headline-input"
            rows="3"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste or type any news headline, social media hook, or article title here..."
            className="w-full px-4 py-3.5 text-slate-800 placeholder-slate-400 bg-slate-50/80 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 text-base sm:text-lg resize-none transition-all duration-200 shadow-inner"
          />

          {headline && (
            <button
              type="button"
              onClick={() => setHeadline('')}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              title="Clear text"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Test Presets */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1 text-indigo-500" />
              1-Click Benchmark Headlines:
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_HEADLINES.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setHeadline(sample.text);
                  onAnalyze(sample.text);
                }}
                className={`inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all duration-200 cursor-pointer shadow-2xs ${
                  sample.type === 'clickbait'
                    ? 'bg-rose-50/70 text-rose-700 border-rose-200/80 hover:bg-rose-100 hover:border-rose-300 hover:shadow-xs'
                    : 'bg-emerald-50/70 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100 hover:border-emerald-300 hover:shadow-xs'
                }`}
              >
                {sample.type === 'clickbait' ? (
                  <Flame className="w-3.5 h-3.5 mr-1.5 text-rose-500 shrink-0" />
                ) : (
                  <CheckCircle className="w-3.5 h-3.5 mr-1.5 text-emerald-500 shrink-0" />
                )}
                <span>{sample.label}</span>
                <ArrowRight className="w-3 h-3 ml-1.5 opacity-40" />
              </button>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end pt-2">
          <button
            type="submit"
            disabled={!headline.trim() || isLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm shadow-lg shadow-indigo-200/80 hover:shadow-xl hover:shadow-indigo-300/80 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all duration-200 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="animate-spin -ml-1 mr-2.5 h-4 w-4 text-white" />
                <span>Evaluating Trust Patterns...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                <span>Analyze Headline &amp; Pop-up Verdict</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
