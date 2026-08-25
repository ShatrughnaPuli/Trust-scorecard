import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Flame, Info } from 'lucide-react';

export default function SpeedometerGauge({ score = 0, status = 'Reliable', confidence = 0 }) {
  const normalizedScore = Math.max(0, Math.min(100, score));
  const [displayScore, setDisplayScore] = useState(0);

  // Dynamic animated count-up for score numbers
  useEffect(() => {
    let startTimestamp = null;
    const duration = 750; // ms
    const initialScore = displayScore;
    const targetScore = normalizedScore;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out cubic function
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = initialScore + (targetScore - initialScore) * easeOut;
      setDisplayScore(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [normalizedScore]);

  // Needle rotation angle: -90deg (0%) to +90deg (100%)
  const needleAngle = -90 + (normalizedScore / 100) * 180;

  // Visual Theme Configuration
  const getTheme = () => {
    if (normalizedScore <= 40) {
      return {
        label: 'Reliable Headline',
        color: '#10B981', // emerald-500
        textColor: 'text-emerald-700',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        badgeBg: 'bg-emerald-100 text-emerald-800',
        icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 mr-1.5" />,
        description: 'Low probability of clickbait. Objective, factual tone consistent with reliable journalism.',
        risk: 'Low Risk'
      };
    } else if (normalizedScore <= 70) {
      return {
        label: 'Sensational Tone',
        color: '#F59E0B', // amber-500
        textColor: 'text-amber-700',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        badgeBg: 'bg-amber-100 text-amber-800',
        icon: <AlertTriangle className="w-5 h-5 text-amber-600 mr-1.5" />,
        description: 'Moderate sensationalism detected. Contains exaggerated wording or emotional hooks.',
        risk: 'Moderate Risk'
      };
    } else {
      return {
        label: 'High Clickbait',
        color: '#EF4444', // rose-500
        textColor: 'text-rose-700',
        bgColor: 'bg-rose-50',
        borderColor: 'border-rose-200',
        badgeBg: 'bg-rose-100 text-rose-800',
        icon: <Flame className="w-5 h-5 text-rose-600 mr-1.5" />,
        description: 'High clickbait score. Exploits curiosity gap, hyperbole, or urgent emotional triggers.',
        risk: 'High Risk'
      };
    }
  };

  const theme = getTheme();

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 flex flex-col items-center justify-between transition-all duration-300">
      <div className="w-full flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Clickbait Probability</h3>
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold ${theme.badgeBg} shadow-2xs`}>
          {theme.risk}
        </span>
      </div>

      {/* SVG Speedometer Gauge */}
      <div className="relative w-64 h-36 flex items-center justify-center my-2">
        <svg viewBox="0 0 200 115" className="w-full h-full overflow-visible">
          {/* Definitions for smooth gradients */}
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="40%" stopColor="#34D399" />
              <stop offset="55%" stopColor="#FBBF24" />
              <stop offset="70%" stopColor="#F59E0B" />
              <stop offset="85%" stopColor="#F87171" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
            <filter id="needleGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Background Arc Track */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Colored Gradient Progress Arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray="251.3"
            strokeDashoffset="0"
          />

          {/* Color Zone Indicators / Tick Marks */}
          <line x1="20" y1="100" x2="12" y2="100" stroke="#94A3B8" strokeWidth="2" />
          <line x1="100" y1="20" x2="100" y2="12" stroke="#94A3B8" strokeWidth="2" />
          <line x1="180" y1="100" x2="188" y2="100" stroke="#94A3B8" strokeWidth="2" />

          {/* Center Hub */}
          <circle cx="100" cy="100" r="9" fill="#1E293B" />
          <circle cx="100" cy="100" r="4" fill="#FFFFFF" />

          {/* Rotating Needle with smooth spring physics */}
          <g
            style={{
              transformOrigin: '100px 100px',
              transform: `rotate(${needleAngle}deg)`,
              transition: 'transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)'
            }}
            filter="url(#needleGlow)"
          >
            <polygon points="98,100 102,100 100.8,24 99.2,24" fill="#0F172A" />
            <circle cx="100" cy="24" r="3.5" fill={theme.color} />
          </g>
        </svg>

        {/* Labels around gauge */}
        <span className="absolute bottom-0 left-2 text-[11px] font-bold text-emerald-600">0%</span>
        <span className="absolute -top-1 text-[11px] font-bold text-amber-500">50%</span>
        <span className="absolute bottom-0 right-2 text-[11px] font-bold text-rose-600">100%</span>
      </div>

      {/* Numerical readout with animated count-up */}
      <div className="text-center mt-2">
        <div className="flex items-baseline justify-center space-x-1">
          <span className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 tabular-nums">
            {displayScore.toFixed(1)}
          </span>
          <span className="text-2xl font-bold text-slate-500">%</span>
        </div>
        
        {/* Status Pill */}
        <div className="mt-2 inline-flex items-center px-4 py-1.5 rounded-full border text-xs sm:text-sm font-extrabold shadow-sm transition-all duration-300"
          style={{ backgroundColor: theme.color + '15', borderColor: theme.color + '40', color: theme.color }}>
          {theme.icon}
          <span>{status}</span>
        </div>
      </div>

      {/* Description card */}
      <div className={`w-full mt-5 p-4 rounded-2xl border ${theme.borderColor} ${theme.bgColor} text-left transition-all duration-300 shadow-2xs`}>
        <div className="flex items-start space-x-2">
          <Info className={`w-4 h-4 mt-0.5 shrink-0 ${theme.textColor}`} />
          <p className={`text-xs font-semibold ${theme.textColor} leading-relaxed`}>
            {theme.description}
          </p>
        </div>
        {confidence > 0 && (
          <div className="mt-2.5 pt-2 border-t border-slate-200/50 flex justify-between items-center text-[11px] text-slate-500 font-medium">
            <span>Model Confidence</span>
            <span className="font-extrabold text-slate-700">{confidence.toFixed(1)}%</span>
          </div>
        )}
      </div>
    </div>
  );
}
