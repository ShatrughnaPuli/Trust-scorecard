import React, { useState, useEffect } from 'react';
import axios from 'axios';
import confetti from 'canvas-confetti';
import Header from './components/Header';
import HeadlineInput from './components/HeadlineInput';
import SpeedometerGauge from './components/SpeedometerGauge';
import LexicalFlagging from './components/LexicalFlagging';
import HistoryList from './components/HistoryList';
import ResultModal from './components/ResultModal';
import ComparisonMode from './components/ComparisonMode';
import { 
  AlertCircle, Zap, GitCompare, Sparkles, Wand2, 
  ShieldCheck, Eye, Layers 
} from 'lucide-react';

import { API_BASE_URL } from './config/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('analyzer'); // 'analyzer' or 'comparison'
  const [headline, setHeadline] = useState("10 Shocking Secrets Airlines Don't Want You to Know! (Number 7 Will Blow Your Mind!)");
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshingHistory, setIsRefreshingHistory] = useState(false);
  const [isBackendOnline, setIsBackendOnline] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Fetch scan history
  const fetchHistory = async () => {
    try {
      setIsRefreshingHistory(true);
      const res = await axios.get(`${API_BASE_URL}/history`);
      setHistory(res.data || []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn('Backend history fetch error:', err.message);
      setIsBackendOnline(false);
    } finally {
      setIsRefreshingHistory(false);
    }
  };

  // Analyze headline & pop up modal
  const handleAnalyze = async (textToAnalyze, shouldOpenModal = true) => {
    const text = textToAnalyze || headline;
    if (!text.trim()) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await axios.post(`${API_BASE_URL}/analyze`, {
        headline: text.trim()
      });

      setCurrentAnalysis(res.data);
      setIsBackendOnline(true);

      // Trigger pop-up modal if requested
      if (shouldOpenModal) {
        setIsModalOpen(true);
      }

      // Celebratory confetti if reliable
      if (res.data.clickbait_score <= 35) {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.7 },
          colors: ['#10B981', '#34D399', '#6EE7B7']
        });
      }

      fetchHistory();
    } catch (err) {
      console.error('Error analyzing headline:', err);
      setErrorMessage(
        err.response?.data?.detail || 'Unable to connect to the analysis engine. Please ensure the backend is running.'
      );
      setIsBackendOnline(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Test neutral rewrite
  const handleTestRewrite = (rewriteText) => {
    setHeadline(rewriteText);
    showToast(`Evaluating neutral rewrite: "${rewriteText}"`);
    handleAnalyze(rewriteText, true);
  };

  // Initial load
  useEffect(() => {
    fetchHistory();
    // Preload sample analysis without forcing initial pop-up on first render
    handleAnalyze("10 Shocking Secrets Airlines Don't Want You to Know! (Number 7 Will Blow Your Mind!)", false);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-indigo-100 selection:text-indigo-900 font-sans">
      {/* Header */}
      <Header isBackendOnline={isBackendOnline} />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center space-x-2 text-xs font-semibold animate-fadeIn border border-slate-700">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Pop-up Result Modal */}
      <ResultModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        analysis={currentAnalysis}
        onTestRewrite={handleTestRewrite}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Intro Hero */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-3 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Next-Gen Credibility &amp; Sensationalism Engine</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Clickbait &amp; Trust Scorecard
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
            Detect psychological click-hooks, evaluate journalistic credibility, and neutralize sensational headlines with Machine Learning.
          </p>

          {/* Tab Navigation Switcher */}
          <div className="mt-6 inline-flex p-1.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('analyzer')}
              className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'analyzer'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Headline Analyzer</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('comparison')}
              className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'comparison'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>A/B Comparison Studio</span>
            </button>
          </div>
        </div>

        {/* Offline Warning */}
        {!isBackendOnline && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-xs sm:text-sm font-medium">
                Backend API is currently offline at <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">{API_BASE_URL}</code>.
              </p>
            </div>
            <button
              onClick={() => {
                fetchHistory();
                handleAnalyze(headline, false);
              }}
              className="text-xs font-bold text-amber-900 underline hover:no-underline ml-4 cursor-pointer"
            >
              Reconnect
            </button>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center space-x-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-xs sm:text-sm font-medium">{errorMessage}</p>
          </div>
        )}

        {/* Dynamic Content based on Active Tab */}
        {activeTab === 'analyzer' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column */}
            <div className="lg:col-span-8 space-y-8">
              {/* Input Card */}
              <HeadlineInput
                headline={headline}
                setHeadline={setHeadline}
                onAnalyze={(text) => handleAnalyze(text, true)}
                isLoading={isLoading}
              />

              {/* In-Page Results Display */}
              {currentAnalysis && (
                <div className="space-y-6 animate-fadeIn">
                  {/* Prominent Active Headline Card */}
                  <div className="p-5 rounded-3xl bg-white border border-indigo-200 shadow-md flex items-start space-x-4">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0 shadow-2xs">
                      <Zap className="w-5 h-5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 flex items-center space-x-1">
                          <span>🎯 Target Headline Currently Under Evaluation:</span>
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          {currentAnalysis.headline.split(' ').length} words
                        </span>
                      </div>
                      <p className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                        "{currentAnalysis.headline}"
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-indigo-600" />
                      <span>Live Results Dashboard</span>
                    </h3>

                    <button
                      type="button"
                      onClick={() => setIsModalOpen(true)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Open Pop-up Modal</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SpeedometerGauge
                      score={currentAnalysis.clickbait_score}
                      status={currentAnalysis.status}
                      confidence={currentAnalysis.confidence}
                    />

                    <LexicalFlagging
                      headline={currentAnalysis.headline}
                      triggerWords={currentAnalysis.trigger_words}
                      status={currentAnalysis.status}
                    />
                  </div>

                  {/* Neutralized Alternative Banner */}
                  {currentAnalysis.suggested_rewrite && (
                    <div className="p-5 rounded-3xl bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border border-indigo-100/80 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5 text-indigo-700">
                          <Wand2 className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-wider">
                            AI Neutralized Alternative Available
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-800">
                          "{currentAnalysis.suggested_rewrite}"
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTestRewrite(currentAnalysis.suggested_rewrite)}
                        className="shrink-0 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-all cursor-pointer"
                      >
                        Evaluate Rewrite
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Deduplicated History Sidebar */}
            <div className="lg:col-span-4">
              <div className="sticky top-24">
                <HistoryList
                  history={history}
                  onSelectHeadline={(hl) => {
                    setHeadline(hl);
                    handleAnalyze(hl, true);
                  }}
                  onRefresh={fetchHistory}
                  isRefreshing={isRefreshingHistory}
                />
              </div>
            </div>
          </div>
        ) : (
          <ComparisonMode onRefreshHistory={fetchHistory} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-16 text-center text-xs text-slate-500">
        <p>
          Clickbait &amp; Trust Scorecard • Full-Stack AI Application (FastAPI + SQLite + scikit-learn + React)
        </p>
      </footer>
    </div>
  );
}
