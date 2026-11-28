import { AlertTriangle, CheckCircle2, ShieldAlert, TrendingUp } from 'lucide-react';
import type { AtsScoreSnapshot } from './types';

interface ScoreGaugeProps {
  score: number;
  band: 'low' | 'fair' | 'strong';
  history: AtsScoreSnapshot[];
  isEvaluating?: boolean;
}

export function ScoreGauge({ score, band, history, isEvaluating }: ScoreGaugeProps) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    band === 'strong' ? '#14B8A6' : band === 'fair' ? '#F59E0B' : '#EF4444';

  const bandLabel =
    band === 'strong'
      ? 'Strong Match'
      : band === 'fair'
        ? 'Needs Polish'
        : 'High Risk';

  const badgeStyle =
    band === 'strong'
      ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
      : band === 'fair'
        ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
        : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300';

  const BandIcon =
    band === 'strong' ? CheckCircle2 : band === 'fair' ? AlertTriangle : ShieldAlert;

  // Sparkline coordinates for history trend
  const sparkPoints =
    history.length >= 2
      ? history
          .map((snap, idx) => {
            const x = (idx / (history.length - 1)) * 120;
            const y = 26 - (Math.max(0, Math.min(100, snap.score)) / 100) * 22;
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(' ')
      : null;

  const delta =
    history.length >= 2 ? history[history.length - 1].score - history[0].score : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-4">
        <div
          role="meter"
          aria-label="Estimated ATS compatibility score"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clamped}
          className="relative flex h-28 w-28 shrink-0 items-center justify-center"
        >
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
            <circle
              cx="54"
              cy="54"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-slate-100 dark:text-slate-800"
            />
            <circle
              cx="54"
              cy="54"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {clamped}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              / 100 est.
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
            >
              <BandIcon className="h-3.5 w-3.5" />
              {bandLabel}
            </span>
            {isEvaluating && (
              <span className="text-[11px] font-medium text-slate-400">Updating...</span>
            )}
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Estimated ATS readability &amp; screening score. Real employer ATS filters vary by company.
          </p>

          {sparkPoints && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/70">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <TrendingUp className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>
                  Trend ({delta >= 0 ? `+${delta}` : delta} pts)
                </span>
              </div>
              <svg
                width="120"
                height="28"
                viewBox="0 0 120 28"
                aria-label="ATS score history trend"
                className="overflow-visible"
              >
                <polyline
                  fill="none"
                  stroke="#4F46E5"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparkPoints}
                />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
