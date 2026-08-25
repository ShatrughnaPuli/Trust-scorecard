import React, { useState } from 'react';
import axios from 'axios';
import { 
  GitCompare, ArrowRight, Sparkles, CheckCircle2, 
  Flame, Award, RefreshCw, X 
} from 'lucide-react';
import SpeedometerGauge from './SpeedometerGauge';
import { API_BASE_URL } from '../config/api';

const PRESET_COMPARISONS = [
  {
    title: 'Health & Diet',
    headlineA: 'This Simple Trick Melts Belly Fat Overnight – Doctors Are Terrified!',
    headlineB: 'Clinical Study Examines Dietary Interventions and Metabolic Health Outcomes'
  },
  {
    title: 'Aviation & Safety',
    headlineA: "10 Shocking Secrets Airlines Don't Want You to Know! (Number 7 Will Blow Your Mind!)",
    headlineB: 'Federal Aviation Administration Implements Updated Commercial Flight Safety Protocols'
  },
  {
    title: 'Tech & Economy',
    headlineA: 'Billionaires Are Panicking Over This New Viral AI Loophole!',
    headlineB: 'Tech Giants Announce Joint Research Consortium to Advance AI Safety Standards'
  }
];

export default function ComparisonMode({ onRefreshHistory }) {
  const [headlineA, setHeadlineA] = useState(PRESET_COMPARISONS[0].headlineA);
  const [headlineB, setHeadlineB] = useState(PRESET_COMPARISONS[0].headlineB);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCompare = async () => {
    if (!headlineA.trim() || !headlineB.trim()) return;

    setIsLoading(true);
    setError('');

    try {
      const res = await axios.post(`${API_BASE_URL}/compare`, {
        headline_a: headlineA.trim(),
        headline_b: headlineB.trim()
      });
      setComparisonResult(res.data);
      if (onRefreshHistory) onRefreshHistory();
    } catch (err) {
      console.error('Comparison error:', err);
      setError(err.response?.data?.detail || 'Unable to compare headlines.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPreset = (preset) => {
    setHeadlineA(preset.headlineA);
    setHeadlineB(preset.headlineB);
    setComparisonResult(null);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Introduction Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-lg border border-slate-100">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-md shadow-purple-200">
            <GitCompare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Head-to-Head A/B Comparison Studio</h3>
            <p className="text-xs text-slate-500">
              Test two variations of a headline side-by-side to optimize trust and eliminate clickbait hooks.
            </p>
          </div>
        </div>

        {/* Preset Selector */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
            Load Pre-configured A/B Scenarios:
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESET_COMPARISONS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => loadPreset(preset)}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200 hover:bg-purple-50 hover:border-purple-200 hover:text-purple-700 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                <span>{preset.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dual Input Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Headline A */}
          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-[10px] mr-1.5 font-bold">
                  A
                </span>
                Option A (e.g., Draft or Viral Version)
              </span>
              {headlineA && (
                <button onClick={() => setHeadlineA('')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <textarea
              rows="3"
              value={headlineA}
              onChange={(e) => setHeadlineA(e.target.value)}
              placeholder="Enter first headline..."
              className="w-full p-3 text-sm rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/40 text-slate-800 resize-none"
            />
          </div>

          {/* Headline B */}
          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] mr-1.5 font-bold">
                  B
                </span>
                Option B (e.g., Journalistic Alternative)
              </span>
              {headlineB && (
                <button onClick={() => setHeadlineB('')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <textarea
              rows="3"
              value={headlineB}
              onChange={(e) => setHeadlineB(e.target.value)}
              placeholder="Enter second headline..."
              className="w-full p-3 text-sm rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/40 text-slate-800 resize-none"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleCompare}
            disabled={!headlineA.trim() || !headlineB.trim() || isLoading}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-semibold text-sm shadow-md shadow-purple-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Running Comparative Analysis...</span>
              </>
            ) : (
              <>
                <GitCompare className="w-4 h-4" />
                <span>Compare Headlines Head-to-Head</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <p className="mt-4 text-xs font-semibold text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">
            {error}
          </p>
        )}
      </div>

      {/* Comparison Results Card */}
      {comparisonResult && (
        <div className="space-y-6 animate-fadeIn">
          {/* Verdict Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3.5 text-center sm:text-left">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
                  Head-to-Head Verdict
                </span>
                <h4 className="text-lg sm:text-xl font-extrabold">{comparisonResult.verdict}</h4>
              </div>
            </div>

            <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-center shrink-0">
              <span className="text-[11px] uppercase tracking-wider block text-purple-200 font-semibold">Delta Score</span>
              <span className="text-2xl font-black">{Math.abs(comparisonResult.score_difference).toFixed(1)}%</span>
            </div>
          </div>

          {/* Side-by-Side Speedometers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Headline A Result */}
            <div className="p-6 bg-white rounded-3xl shadow-lg border border-slate-100 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
                  <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-[10px] mr-1.5 font-bold">
                    A
                  </span>
                  Headline A Evaluation
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-800 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                "{comparisonResult.headline_a.headline}"
              </p>
              <SpeedometerGauge
                score={comparisonResult.headline_a.clickbait_score}
                status={comparisonResult.headline_a.status}
                confidence={comparisonResult.headline_a.confidence}
              />
              <div className="pt-2">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Flagged Triggers:</span>
                {comparisonResult.headline_a.trigger_words.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {comparisonResult.headline_a.trigger_words.map((tw, i) => (
                      <span key={i} className="text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md border border-rose-200 font-semibold">
                        "{tw}"
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-emerald-700 font-medium">None (Clean)</span>
                )}
              </div>
            </div>

            {/* Headline B Result */}
            <div className="p-6 bg-white rounded-3xl shadow-lg border border-slate-100 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] mr-1.5 font-bold">
                    B
                  </span>
                  Headline B Evaluation
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-800 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                "{comparisonResult.headline_b.headline}"
              </p>
              <SpeedometerGauge
                score={comparisonResult.headline_b.clickbait_score}
                status={comparisonResult.headline_b.status}
                confidence={comparisonResult.headline_b.confidence}
              />
              <div className="pt-2">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Flagged Triggers:</span>
                {comparisonResult.headline_b.trigger_words.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {comparisonResult.headline_b.trigger_words.map((tw, i) => (
                      <span key={i} className="text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md border border-rose-200 font-semibold">
                        "{tw}"
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-emerald-700 font-medium">None (Clean)</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
