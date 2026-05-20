import { useState, useMemo } from 'react';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';
import { TrendingUp, Award, DollarSign, Target, Percent } from 'lucide-react';

export default function BudgetForecaster() {
  const { isDarkMode } = useUIStore();
  const [budget, setBudget] = useState(25000);
  const [cpc, setCpc] = useState(1.85);
  const [convRate, setConvRate] = useState(2.8);
  const [avgOrderVal, setAvgOrderVal] = useState(120);

  const forecast = useMemo(() => {
    const projectedClicks = Math.round(budget / cpc);
    const projectedConversions = Math.round(projectedClicks * (convRate / 100));
    const revenue = projectedConversions * avgOrderVal;
    const profit = revenue - budget;
    const roi = budget > 0 ? (profit / budget) * 100 : 0;
    const cpa = projectedConversions > 0 ? budget / projectedConversions : 0;

    return {
      clicks: projectedClicks,
      conversions: projectedConversions,
      revenue,
      profit,
      roi: Math.round(roi),
      cpa: cpa.toFixed(2),
    };
  }, [budget, cpc, convRate, avgOrderVal]);

  return (
    <div className={cn(
      "card-premium p-6 lg:p-8 shadow-xl relative overflow-hidden transition-all duration-500 hover:border-indigo-500/20",
      isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-200/60"
    )}>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Side Controls */}
        <div className="flex-1 space-y-6">
          <div className="space-y-1.5 border-b pb-4 border-app-border">
            <span className={cn("text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded border flex items-center gap-1.5 backdrop-blur-md w-fit", 
              isDarkMode ? "bg-amber-500/10 text-amber-400 border-amber-500/15" : "bg-amber-50 text-amber-700 border-amber-100")}>
              <TrendingUp size={8} /> Investment Simulation Intel
            </span>
            <h3 className={cn("text-lg font-black tracking-tight font-display mt-2", isDarkMode ? "text-white" : "text-slate-900")}>
              CAMPAIGN CAPITAL FORECASTER
            </h3>
            <p className="text-app-muted text-xs font-medium leading-relaxed">
              Estimate yield, cost boundaries, and net yield outcomes based on client operational variables.
            </p>
          </div>

          <div className="space-y-4">
            {/* Budget Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-bold text-app-muted uppercase tracking-wider">Operational Budget Allocation</label>
                <span className={cn("text-[13px] font-mono font-bold px-2 py-0.5 rounded", isDarkMode ? "bg-white/5 text-slate-200" : "bg-slate-100 text-slate-800")}>
                  ${budget.toLocaleString()}
                </span>
              </div>
              <input 
                type="range" 
                min="5000" 
                max="250000" 
                step="5000"
                value={budget} 
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-1 bg-indigo-500/20 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            {/* Grid of Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Cost Per Click */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-app-muted uppercase">Target CPC</label>
                  <span className={cn("text-xs font-mono font-semibold", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                    ${cpc.toFixed(2)}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0.25" 
                  max="5.00" 
                  step="0.05"
                  value={cpc} 
                  onChange={(e) => setCpc(Number(e.target.value))}
                  className="w-full h-1.5 bg-indigo-500/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Conversion Rate */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-app-muted uppercase">Conversion Rate</label>
                  <span className={cn("text-xs font-mono font-semibold", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                    {convRate.toFixed(1)}%
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0.5" 
                  max="15.0" 
                  step="0.1"
                  value={convRate} 
                  onChange={(e) => setConvRate(Number(e.target.value))}
                  className="w-full h-1.5 bg-indigo-500/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Avg Order Value */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-app-muted uppercase">Average Yield Value</label>
                  <span className={cn("text-xs font-mono font-semibold", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                    ${avgOrderVal}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="20" 
                  max="500" 
                  step="5"
                  value={avgOrderVal} 
                  onChange={(e) => setAvgOrderVal(Number(e.target.value))}
                  className="w-full h-1.5 bg-indigo-500/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Forecast Metrics (High-end Financial design) */}
        <div className={cn(
          "w-full lg:w-80 rounded-2xl p-6 flex flex-col justify-between border relative overflow-hidden shadow-inner",
          isDarkMode ? "bg-black/30 border-white/5" : "bg-slate-50 border-slate-200/50"
        )}>
          {/* Subtle decoration background grid pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgba(99,102,241,0.04)_0%,transparent_60%)] pointer-events-none" />

          <div className="space-y-6 relative z-10">
            {/* ROI Badge */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-app-muted font-bold uppercase tracking-widest">Yield Multiplier</span>
              <span className={cn(
                "px-2 py-0.5 rounded-md text-xs font-bold font-mono tracking-tight flex items-center gap-1",
                forecast.roi > 0 
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" 
                  : "bg-rose-500/10 text-rose-400 border border-rose-500/10"
              )}>
                <Percent size={12} /> {forecast.roi}% ROI
              </span>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-app-muted uppercase tracking-wider block mb-1">Projected Gross Yield</span>
              <div className={cn("text-3.5xl font-black font-display tracking-tight leading-none", isDarkMode ? "text-white" : "text-slate-900")}>
                ${forecast.revenue.toLocaleString()}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-app-border">
              <div>
                <span className="text-[9px] font-semibold text-app-muted uppercase block">Estimated Leads</span>
                <span className={cn("text-lg font-black font-display tracking-tight", isDarkMode ? "text-indigo-400" : "text-indigo-600")}>
                  {forecast.conversions.toLocaleString()}
                </span>
                <span className="text-[8px] text-app-muted/60 block mt-0.5">at {convRate}% CVR</span>
              </div>
              <div>
                <span className="text-[9px] font-semibold text-app-muted uppercase block">Estimated Clicks</span>
                <span className={cn("text-lg font-black font-display tracking-tight", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                  {forecast.clicks.toLocaleString()}
                </span>
                <span className="text-[8px] text-app-muted/60 block mt-0.5">at ${cpc} CPC</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs py-1.5">
              <span className="text-app-muted font-bold uppercase text-[9px] tracking-wider">Marginal Cost per Lead (CPA)</span>
              <span className={cn("font-semibold font-mono tabular-nums", isDarkMode ? "text-emerald-400" : "text-emerald-700")}>
                ${forecast.cpa}
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-app-border relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-app-muted/60 font-medium font-mono">EST_CONFIDENCE: 94.2%</span>
              <span className="text-[10px] text-indigo-400/80 font-bold uppercase tracking-widest flex items-center gap-1 hover:text-indigo-300 cursor-pointer">
                Lock Estimates →
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
