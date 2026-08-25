import React from 'react';
import { ShieldCheck, Sparkles, Activity } from 'lucide-react';

export default function Header({ isBackendOnline = true }) {
  return (
    <header className="border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">Trust Scorecard</h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                <Sparkles className="w-3 h-3 mr-1 text-indigo-500" />
                AI Verified
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">Clickbait &amp; Headline Credibility Analyzer</p>
          </div>
        </div>

        {/* Right side system pill */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600">
            <span className={`w-2 h-2 rounded-full ${isBackendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
            <span className="hidden md:inline">Engine:</span>
            <span className="text-slate-900 font-semibold">{isBackendOnline ? 'Naive Bayes + TF-IDF' : 'Connecting...'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
