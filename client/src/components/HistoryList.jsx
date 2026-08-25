import React, { useState, useMemo } from 'react';
import axios from 'axios';
import { 
  History, Clock, RefreshCw, Trash2, Search, 
  CheckCircle2, AlertTriangle, Flame, Filter, Sparkles 
} from 'lucide-react';

import { API_BASE_URL } from '../config/api';

export default function HistoryList({ 
  history = [], 
  onSelectHeadline, 
  onRefresh, 
  isRefreshing = false 
}) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const getBadgeStyle = (score) => {
    if (score <= 40) {
      return {
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600 shrink-0" />
      };
    } else if (score <= 70) {
      return {
        bg: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600 shrink-0" />
      };
    } else {
      return {
        bg: 'bg-rose-50 text-rose-700 border-rose-200',
        icon: <Flame className="w-3.5 h-3.5 mr-1 text-rose-600 shrink-0" />
      };
    }
  };

  // Filter history based on status and search query
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const matchesStatus = 
        filterStatus === 'ALL' || 
        item.status.toUpperCase() === filterStatus;
      
      const matchesQuery = 
        !searchQuery.trim() || 
        item.headline.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesStatus && matchesQuery;
    });
  }, [history, filterStatus, searchQuery]);

  const handleDeleteItem = async (e, id) => {
    e.stopPropagation();
    try {
      await axios.delete(`${API_BASE_URL}/history/${id}`);
      onRefresh();
    } catch (err) {
      console.error('Failed to delete history item:', err);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear all scan history?')) {
      setIsDeleting(true);
      try {
        await axios.delete(`${API_BASE_URL}/history`);
        onRefresh();
      } catch (err) {
        console.error('Failed to clear history:', err);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <History className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Unique Scans</h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {history.length}
          </span>
        </div>

        <div className="flex items-center space-x-1">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
          </button>

          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              disabled={isDeleting}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Clear all history"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter recent headlines..."
          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 placeholder-slate-400"
        />
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-1 mb-3 overflow-x-auto pb-1">
        {['ALL', 'RELIABLE', 'SENSATIONAL', 'CLICKBAIT'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              filterStatus === status
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Scrollable Scan List */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[500px]">
        {filteredHistory.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <Clock className="w-7 h-7 mx-auto mb-2 opacity-40" />
            <p className="text-xs font-semibold text-slate-500">No matching scans</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {searchQuery || filterStatus !== 'ALL' ? 'Try adjusting your search or filters' : 'Analyze a headline to begin'}
            </p>
          </div>
        ) : (
          filteredHistory.map((item) => {
            const badge = getBadgeStyle(item.clickbait_score);
            return (
              <div
                key={item.id}
                onClick={() => onSelectHeadline(item.headline)}
                className="group relative p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-md transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-1 mb-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.bg}`}>
                    {badge.icon}
                    {item.clickbait_score.toFixed(0)}% • {item.status}
                  </span>

                  <div className="flex items-center space-x-1">
                    <span className="text-[10px] text-slate-400 font-medium">
                      {item.timestamp ? item.timestamp.split(' ')[1] || item.timestamp : ''}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteItem(e, item.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-all cursor-pointer"
                      title="Delete record"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <p className="text-xs font-medium text-slate-800 group-hover:text-indigo-600 line-clamp-2 transition-colors">
                  {item.headline}
                </p>

                {item.trigger_words && item.trigger_words.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {item.trigger_words.slice(0, 2).map((tw, idx) => (
                      <span key={idx} className="text-[9px] bg-red-50 text-red-600 px-1.5 py-0.2 rounded border border-red-100 font-semibold">
                        "{tw}"
                      </span>
                    ))}
                    {item.trigger_words.length > 2 && (
                      <span className="text-[9px] text-slate-400 font-medium">
                        +{item.trigger_words.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-400 text-center flex items-center justify-center space-x-1">
        <Sparkles className="w-3 h-3 text-indigo-400" />
        <span>Deduplicated in SQLite history</span>
      </div>
    </div>
  );
}
