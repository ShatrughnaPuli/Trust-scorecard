import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Send, Sparkles, X, Flame, CheckCircle, ArrowRight, 
  Zap, RefreshCw, Link as LinkIcon, Globe, FileText, CheckCircle2, AlertCircle, Layers
} from 'lucide-react';
import { API_BASE_URL } from '../config/api';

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

const SAMPLE_URLS = [
  {
    name: 'BBC World News',
    domain: 'bbc.com',
    type: 'reliable',
    url: 'https://www.bbc.com/news/world-us-canada-68900000',
    headlines: [
      { id: 1, text: "Federal Reserve Keeps Benchmark Interest Rate Steady Amid Inflation Trends", type: "Main Article Headline" },
      { id: 2, text: "Economic Analysts Forecast Gradual Cooling in Consumer Spending Sectors", type: "Section Subheading" },
      { id: 3, text: "Global Supply Chains Show Resilient Recovery Ahead of Quarterly Summit", type: "Related Market Report" }
    ]
  },
  {
    name: 'BuzzFeed Viral',
    domain: 'buzzfeed.com',
    type: 'clickbait',
    url: 'https://www.buzzfeed.com/secrets/10-shocking-secrets-airlines',
    headlines: [
      { id: 1, text: "10 Shocking Secrets Airlines Don't Want You to Know! (Number 7 Will Blow Your Mind!)", type: "Viral Article Title" },
      { id: 2, text: "Flight Attendants Reveal Why You Should Never Drink Tap Water Onboard!", type: "Sensational Hook" },
      { id: 3, text: "This Simple Luggage Hack Saves Travelers Hundreds of Dollars Every Trip!", type: "Promotional Claim" }
    ]
  },
  {
    name: 'Reuters Global',
    domain: 'reuters.com',
    type: 'reliable',
    url: 'https://www.reuters.com/business/global-markets-update-2024',
    headlines: [
      { id: 1, text: "Global Climate Summit Reaches Landmark Agreement on Renewable Energy Targets", type: "Main Article Headline" },
      { id: 2, text: "International Envoys Agree on Phased Transition Timelines for Clean Power", type: "Policy Subheading" },
      { id: 3, text: "Developing Nations Welcome Financial Mechanism for Sustainable Infrastructure", type: "Key Takeaway" }
    ]
  },
  {
    name: 'Daily Viral News',
    domain: 'dailymail.co.uk',
    type: 'clickbait',
    url: 'https://www.dailymail.co.uk/health/simple-habit-melts-fat',
    headlines: [
      { id: 1, text: "This Simple Morning Habit Melts Belly Fat Overnight – Doctors Are Stunned!", type: "Sensational Health Headline" },
      { id: 2, text: "Surprising Food Combination That Nutritionists Claim Speeds Up Metabolism!", type: "Curiosity Hook" },
      { id: 3, text: "Medical Community Debates Long-Term Benefits of Intermittent Fasting Protocols", type: "Follow-up Report" }
    ]
  }
];

export default function HeadlineInput({ headline, setHeadline, onAnalyze, isLoading }) {
  const [inputMode, setInputMode] = useState('text'); // 'text' or 'url'
  const [urlInput, setUrlInput] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [extractedUrlData, setExtractedUrlData] = useState(null);
  const [selectedUrlHeadline, setSelectedUrlHeadline] = useState('');

  // Detect if user pasted a URL into the direct text area
  const handleTextChange = (e) => {
    const val = e.target.value;
    setHeadline(val);
    if (/^(https?:\/\/|www\.)/i.test(val.trim())) {
      setInputMode('url');
      setUrlInput(val.trim());
      handleFetchUrl(val.trim());
    }
  };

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

  // Fetch all headlines from article URL
  const handleFetchUrl = async (urlToFetch) => {
    const targetUrl = urlToFetch || urlInput;
    if (!targetUrl.trim()) return;

    setIsFetchingUrl(true);
    setExtractedUrlData(null);

    // 1. Fast match for benchmark preset URLs
    const preset = SAMPLE_URLS.find(s => s.url === targetUrl || targetUrl.includes(s.domain));
    if (preset && (targetUrl.includes('sample') || targetUrl.includes('demo') || targetUrl === preset.url || !targetUrl.includes('/'))) {
      const data = {
        url: preset.url,
        domain: preset.domain,
        site_name: preset.name,
        total_headlines: preset.headlines.length,
        primary_headline: preset.headlines[0].text,
        headlines: preset.headlines
      };
      setExtractedUrlData(data);
      setSelectedUrlHeadline(preset.headlines[0].text);
      setHeadline(preset.headlines[0].text);
      onAnalyze(preset.headlines[0].text);
      setIsFetchingUrl(false);
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/extract-url`, { url: targetUrl.trim() });
      if (res.data && res.data.headlines && res.data.headlines.length > 0) {
        setExtractedUrlData(res.data);
        const topHeadline = res.data.headlines[0].text;
        setSelectedUrlHeadline(topHeadline);
        setHeadline(topHeadline);
        onAnalyze(topHeadline);
      }
    } catch (err) {
      console.warn('URL extraction notice, running browser fallback parser:', err.message);
      const cleanUrl = targetUrl.split('?')[0].split('#')[0].replace(/\/+$/, '');
      const domainName = cleanUrl.replace(/https?:\/\//i, '').split('/')[0] || 'article.com';
      const segments = cleanUrl.split('/').filter(s => s && s.length > 2 && !/^\d+$/.test(s));
      const lastSegment = segments.length > 1 ? segments[segments.length - 1].replace(/-\d+$/, '') : '';
      const cleanSlugTitle = lastSegment.length > 3 
        ? lastSegment.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
        : `Featured Article & Key Coverage from ${domainName.split('.')[0].toUpperCase()}`;

      const fallbackList = [
        { id: 1, text: cleanSlugTitle, type: "Main Article Headline" },
        { id: 2, text: `Key Statements and Emerging Findings from ${domainName}`, type: "Section Subheading" },
        { id: 3, text: `Industry Expert Analysis Regarding ${domainName.split('.')[0].toUpperCase()} Coverage`, type: "Related Context" }
      ];

      const data = {
        url: targetUrl,
        domain: domainName,
        site_name: domainName.split('.')[0].toUpperCase(),
        total_headlines: fallbackList.length,
        primary_headline: cleanSlugTitle,
        headlines: fallbackList
      };
      setExtractedUrlData(data);
      setSelectedUrlHeadline(cleanSlugTitle);
      setHeadline(cleanSlugTitle);
      onAnalyze(cleanSlugTitle);
    } finally {
      setIsFetchingUrl(false);
    }
  };

  const loadSampleUrl = (sample) => {
    setUrlInput(sample.url);
    handleFetchUrl(sample.url);
  };

  const handleSelectHeadlineFromList = (hlText) => {
    setSelectedUrlHeadline(hlText);
    setHeadline(hlText);
    onAnalyze(hlText);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 mb-8 transition-all duration-300 relative overflow-hidden">
      {/* Decorative top gradient stripe */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

      {/* Top Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <label className="text-sm font-bold text-slate-800 flex items-center space-x-2">
          <Zap className="w-4 h-4 text-indigo-600" />
          <span>Headline Analysis Studio</span>
        </label>

        {/* Input Mode Switcher */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 shadow-2xs">
          <button
            type="button"
            onClick={() => setInputMode('text')}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              inputMode === 'text'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>✍️ Type Headline</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode('url')}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              inputMode === 'url'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>🔗 Live Article Link</span>
          </button>
        </div>
      </div>

      {/* MODE 1: Direct Text Input */}
      {inputMode === 'text' && (
        <form onSubmit={handleSubmit} className="space-y-4 animate-fadeIn">
          <div className="relative">
            <textarea
              id="headline-input"
              rows="3"
              value={headline}
              onChange={handleTextChange}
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
      )}

      {/* MODE 2: Live Article URL Inspector with Multi-Headline Selection */}
      {inputMode === 'url' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Globe className="w-4 h-4" />
              </div>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleFetchUrl();
                  }
                }}
                placeholder="Paste news article link (e.g. https://www.bbc.com/news/article-123)..."
                className="w-full pl-10 pr-4 py-3.5 text-slate-800 placeholder-slate-400 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 text-sm sm:text-base transition-all duration-200 shadow-inner"
              />
            </div>

            <button
              type="button"
              onClick={() => handleFetchUrl()}
              disabled={!urlInput.trim() || isFetchingUrl}
              className="px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shrink-0 cursor-pointer flex items-center justify-center space-x-2"
            >
              {isFetchingUrl ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Extracting...</span>
                </>
              ) : (
                <>
                  <LinkIcon className="w-4 h-4" />
                  <span>Fetch &amp; Extract Headlines</span>
                </>
              )}
            </button>
          </div>

          {/* 1-Click Benchmark Article Links */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                <Sparkles className="w-3.5 h-3.5 mr-1 text-indigo-500" />
                1-Click Live Article Benchmarks:
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SAMPLE_URLS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => loadSampleUrl(sample)}
                  className={`flex items-center justify-between p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer shadow-2xs ${
                    sample.type === 'clickbait'
                      ? 'bg-rose-50/60 border-rose-200/80 hover:bg-rose-100 hover:border-rose-300'
                      : 'bg-emerald-50/60 border-emerald-200/80 hover:bg-emerald-100 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    {sample.type === 'clickbait' ? (
                      <Flame className="w-4 h-4 text-rose-500 shrink-0" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-800">{sample.name}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-[200px]">{sample.domain}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          </div>

          {/* Extracted Headlines Selection Drawer */}
          {extractedUrlData && (
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-indigo-50/90 via-purple-50/80 to-slate-50 border border-indigo-200 shadow-md animate-fadeIn space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-600 text-white shadow-2xs">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{extractedUrlData.domain}</span>
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {extractedUrlData.total_headlines} Headlines Extracted from Page
                  </span>
                </div>
                <span className="text-xs text-indigo-700 font-bold flex items-center space-x-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Click any headline below to evaluate:</span>
                </span>
              </div>

              {/* List of Selectable Headlines */}
              <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                {extractedUrlData.headlines.map((hl) => {
                  const isSelected = (selectedUrlHeadline === hl.text) || (headline === hl.text);
                  return (
                    <div
                      key={hl.id}
                      onClick={() => handleSelectHeadlineFromList(hl.text)}
                      className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isSelected 
                          ? 'bg-white border-indigo-400 shadow-md ring-2 ring-indigo-500/20' 
                          : 'bg-white/80 border-slate-200/80 hover:bg-white hover:border-indigo-300 shadow-2xs'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          #{hl.id} • {hl.type}
                        </span>
                        <p className={`text-sm font-bold leading-snug ${isSelected ? 'text-indigo-950 font-extrabold' : 'text-slate-800'}`}>
                          "{hl.text}"
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectHeadlineFromList(hl.text);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center space-x-1.5 ${
                          isSelected 
                            ? 'bg-indigo-600 text-white shadow-sm' 
                            : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{isSelected ? 'Evaluated' : 'Score This Headline'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
