import { useGetPredictionSummary, useGetPredictionTimeline, useGetLivePredictions } from "@workspace/api-client-react";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { CircularProgress } from "@/components/CircularProgress";
import {
  Activity, Clock, Bus, TrendingUp, Zap, Wifi, Battery, Radio,
  AlertTriangle, CheckCircle2, ArrowRight, Cpu, Signal, BarChart3,
  Thermometer, Wind, CloudRain, Sliders
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine, Area, AreaChart
} from "recharts";
import { formatTime, cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";

/* ────────────────────────────────────────────
   COUNTDOWN HOOK
──────────────────────────────────────────── */
function useCountdown(targetIso: string | undefined) {
  const [remaining, setRemaining] = useState({ m: 0, s: 0, total: 0 });
  useEffect(() => {
    if (!targetIso) return;
    const tick = () => {
      const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
      setRemaining({ m: Math.floor(diff / 60000), s: Math.floor((diff % 60000) / 1000), total: diff });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);
  return remaining;
}

/* ────────────────────────────────────────────
   HERO — PREDICTION ENGINE PANEL
──────────────────────────────────────────── */
function PredictionHero({ summary, liveRoutes }: { summary: any; liveRoutes: any[] }) {
  const nextCritical = liveRoutes?.find(r => r.status === "critical") ?? liveRoutes?.[0];
  const countdown = useCountdown(nextCritical?.predictedArrival);
  const accuracy = summary?.predictionAccuracy ?? 91;

  // Animated digit flip
  const Digit = ({ val, label }: { val: number; label: string }) => (
    <div className="flex flex-col items-center">
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={val}
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="block font-mono font-black text-5xl md:text-7xl text-transparent bg-clip-text bg-gradient-to-b from-white via-primary to-secondary tabular-nums leading-none"
          >
            {String(val).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">{label}</span>
    </div>
  );

  return (
    <GlassCard glow="cyan" className="p-6 md:p-8 relative overflow-hidden" delay={0}>
      {/* Background pulse rings */}
      <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full border border-primary/10 animate-ping-slow" />
      <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full border border-primary/20 animate-ping-slow [animation-delay:1s]" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-8">

        {/* Left — prediction info */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-primary">AI Prediction Engine — Active</span>
          </div>

          <h2 className="text-lg md:text-xl font-bold text-white/60 mb-1">Next Event Prediction</h2>
          <div className="flex items-center gap-2 mb-3">
            <Bus className="w-5 h-5 text-primary shrink-0" />
            <p className="text-xl md:text-2xl font-bold text-white truncate">
              {nextCritical?.routeName ?? "No active route"}
            </p>
          </div>

          {/* Countdown */}
          <div className="flex items-end gap-3 mt-4">
            <Digit val={countdown.m} label="min" />
            <span className="text-5xl md:text-7xl font-black text-white/30 mb-2 font-mono">:</span>
            <Digit val={countdown.s} label="sec" />
            <div className="ml-4 mb-2 flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Predicted Arrival</span>
              <span className="font-mono text-lg font-bold text-primary">{formatTime(nextCritical?.predictedArrival)}</span>
              <span className="text-[10px] text-white/40 mt-0.5">{nextCritical?.status === "critical" ? "⚠ Delay Alert" : "On Schedule"}</span>
            </div>
          </div>

          {/* Delay info */}
          {nextCritical && (
            <div className="mt-5 flex flex-wrap gap-3">
              <div className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-mono font-bold border",
                nextCritical.delayMinutes > 5 ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              )}>
                <Clock className="w-4 h-4" />
                {nextCritical.delayMinutes > 0 ? `+${nextCritical.delayMinutes}m delay` : `${Math.abs(nextCritical.delayMinutes)}m early`}
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-mono border bg-white/5 border-white/10 text-white/70">
                <Signal className="w-4 h-4 text-primary" />
                {nextCritical.confidencePercent}% confidence
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-mono border bg-white/5 border-white/10 text-white/70">
                <Bus className="w-4 h-4" />
                {nextCritical.passengers} passengers
              </div>
            </div>
          )}
        </div>

        {/* Right — AI Confidence Meter */}
        <div className="flex flex-col items-center gap-3 shrink-0">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary/80 text-center">AI Confidence Meter</div>
          <div className="relative">
            <CircularProgress
              value={accuracy}
              size={140}
              strokeWidth={10}
              color="text-primary"
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-20 h-20 rounded-full bg-primary/5 border border-primary/20 animate-pulse" />
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-white/40 uppercase tracking-wider">Model Status</div>
            <div className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 justify-center mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Optimal
            </div>
          </div>
        </div>

      </div>
    </GlassCard>
  );
}

/* ────────────────────────────────────────────
   TIMELINE SLIDER
──────────────────────────────────────────── */
function TimelineSlider({ timeline }: { timeline: any[] }) {
  const [sliderIdx, setSliderIdx] = useState(12); // 0-18 (12 past + 1 now + 6 future)
  const total = timeline?.length ?? 19;
  const point = timeline?.[sliderIdx];
  const isFuture = point?.isFuture;

  return (
    <GlassCard className="p-5" delay={0.25}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm flex items-center gap-2">
          <Sliders className="w-4 h-4 text-secondary" />
          Interactive Timeline Explorer
        </h3>
        <div className={cn(
          "text-xs font-mono px-2.5 py-1 rounded-full border font-bold",
          isFuture ? "bg-secondary/10 border-secondary/30 text-secondary" : "bg-primary/10 border-primary/30 text-primary"
        )}>
          {isFuture ? "🔮 Future" : "📡 Past/Present"}
        </div>
      </div>

      {/* Slider track */}
      <div className="relative mb-5">
        <div className="flex justify-between text-[10px] text-white/30 font-mono mb-1.5">
          <span>12h ago</span>
          <span className="text-white/60">NOW</span>
          <span>+6h ahead</span>
        </div>
        <div className="relative h-2 bg-white/5 rounded-full">
          {/* Colored track fill */}
          <div
            className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-secondary via-primary to-cyan-300 transition-all"
            style={{ width: `${(sliderIdx / (total - 1)) * 100}%` }}
          />
          {/* NOW marker */}
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-0.5 bg-white/40"
            style={{ left: `${(12 / (total - 1)) * 100}%` }} />
          <input
            type="range"
            min={0}
            max={total - 1}
            value={sliderIdx}
            onChange={e => setSliderIdx(Number(e.target.value))}
            className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
          />
        </div>
        {/* Thumb indicator */}
        <div className="relative" style={{ left: `calc(${(sliderIdx / (total - 1)) * 100}% - 16px)`, width: 32 }}>
          <div className="w-8 h-8 rounded-full bg-primary border-2 border-white/30 flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.6)] -mt-5 mx-auto">
            <div className="w-2 h-2 rounded-full bg-white" />
          </div>
        </div>
      </div>

      {/* Data at selected point */}
      {point && (
        <div className="grid grid-cols-3 gap-3 mt-2">
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
            <div className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Time</div>
            <div className="font-mono font-bold text-sm text-white">{point.label}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
            <div className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Actual Delay</div>
            <div className={cn("font-mono font-bold text-sm", isFuture ? "text-white/30" : "text-primary")}>
              {isFuture ? "—" : `${point.actual}m`}
            </div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
            <div className="text-[10px] text-white/40 uppercase tracking-wider mb-1">AI Predicted</div>
            <div className="font-mono font-bold text-sm text-secondary">{point.predicted}m</div>
          </div>
        </div>
      )}
    </GlassCard>
  );
}

/* ────────────────────────────────────────────
   WHAT-IF SIMULATOR
──────────────────────────────────────────── */
function WhatIfSimulator() {
  const [traffic, setTraffic] = useState(50);
  const [weather, setWeather] = useState(0); // 0=clear, 1=rain, 2=storm
  const [hour, setHour] = useState(new Date().getHours());
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<null | { delay: number; confidence: number; risk: string }>(null);

  const weatherOptions = [
    { label: "Clear", icon: "☀️", val: 0 },
    { label: "Rain", icon: "🌧️", val: 1 },
    { label: "Storm", icon: "⛈️", val: 2 },
  ];

  const simulate = useCallback(() => {
    setSimulating(true);
    setTimeout(() => {
      const isPeak = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
      const baseDelay = (traffic / 100) * 12;
      const weatherBoost = weather === 1 ? 4 : weather === 2 ? 10 : 0;
      const peakBoost = isPeak ? 6 : 0;
      const delay = Math.round(baseDelay + weatherBoost + peakBoost);
      const confidence = Math.round(95 - weather * 5 - (traffic / 20));
      const risk = delay > 12 ? "Critical" : delay > 6 ? "Moderate" : "Low";
      setResult({ delay, confidence, risk });
      setSimulating(false);
    }, 900);
  }, [traffic, weather, hour]);

  return (
    <GlassCard glow="violet" className="p-5 md:p-6" delay={0.35}>
      <div className="flex items-center gap-2 mb-5">
        <Cpu className="w-5 h-5 text-secondary" />
        <h3 className="font-bold text-base">What-If Simulator</h3>
        <span className="text-[10px] font-mono bg-secondary/10 text-secondary border border-secondary/20 px-2 py-0.5 rounded-full ml-auto uppercase tracking-wider">AI Engine</span>
      </div>

      <div className="space-y-4">
        {/* Traffic */}
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-white/60 flex items-center gap-1.5"><Wind className="w-3 h-3" /> Traffic Density</span>
            <span className="font-mono font-bold text-white">{traffic}%</span>
          </div>
          <input type="range" min={0} max={100} value={traffic} onChange={e => setTraffic(Number(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-violet-500 cursor-pointer" />
          <div className="flex justify-between text-[10px] text-white/30 mt-1">
            <span>Light</span><span>Heavy</span>
          </div>
        </div>

        {/* Weather */}
        <div>
          <div className="text-xs text-white/60 mb-2 flex items-center gap-1.5">
            <CloudRain className="w-3 h-3" /> Weather Conditions
          </div>
          <div className="grid grid-cols-3 gap-2">
            {weatherOptions.map(w => (
              <button key={w.val} onClick={() => setWeather(w.val)}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 rounded-xl border text-xs font-semibold transition-all",
                  weather === w.val ? "bg-secondary/20 border-secondary/50 text-secondary" : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
                )}>
                <span className="text-xl">{w.icon}</span>
                {w.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hour */}
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-white/60 flex items-center gap-1.5"><Clock className="w-3 h-3" /> Time of Day</span>
            <span className="font-mono font-bold text-white">{String(hour).padStart(2,"0")}:00</span>
          </div>
          <input type="range" min={0} max={23} value={hour} onChange={e => setHour(Number(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-violet-500 cursor-pointer" />
          <div className="flex justify-between text-[10px] text-white/30 mt-1">
            <span>12 AM</span><span>12 PM</span><span>11 PM</span>
          </div>
        </div>

        {/* Run button */}
        <button onClick={simulate} disabled={simulating}
          className={cn(
            "w-full py-3 rounded-xl font-bold text-sm tracking-wider uppercase transition-all border",
            simulating
              ? "bg-white/5 border-white/10 text-white/30 cursor-not-allowed"
              : "bg-secondary/20 border-secondary/40 text-secondary hover:bg-secondary/30 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]"
          )}>
          {simulating ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-secondary/30 border-t-secondary rounded-full animate-spin" />
              Simulating…
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Zap className="w-4 h-4" /> Run Simulation
            </span>
          )}
        </button>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={cn(
                "rounded-xl p-4 border",
                result.risk === "Critical" ? "bg-red-500/10 border-red-500/30" :
                result.risk === "Moderate" ? "bg-yellow-500/10 border-yellow-500/30" :
                "bg-emerald-500/10 border-emerald-500/30"
              )}>
              <div className="text-xs uppercase tracking-wider mb-2 font-mono font-bold"
                style={{ color: result.risk === "Critical" ? "#FF4466" : result.risk === "Moderate" ? "#FFD700" : "#00FF9D" }}>
                Simulation Result
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-[10px] text-white/40 uppercase mb-0.5">Predicted Delay</div>
                  <div className="font-mono font-black text-2xl text-white">+{result.delay}<span className="text-sm">m</span></div>
                </div>
                <div>
                  <div className="text-[10px] text-white/40 uppercase mb-0.5">AI Confidence</div>
                  <div className="font-mono font-black text-2xl text-primary">{result.confidence}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-white/40 uppercase mb-0.5">Risk Level</div>
                  <div className={cn("font-bold text-sm mt-1",
                    result.risk === "Critical" ? "text-red-400" : result.risk === "Moderate" ? "text-yellow-400" : "text-emerald-400")}>
                    {result.risk}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}

/* ────────────────────────────────────────────
   SYSTEM STATUS MONITOR
──────────────────────────────────────────── */
function SystemStatusMonitor() {
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(t => t + 1), 3000); return () => clearInterval(id); }, []);

  const sensors = [
    { label: "GPS Transponders", icon: Radio, value: "24/24", ok: true },
    { label: "Data Sync", icon: Wifi, value: "Live", ok: true },
    { label: "AI Model", icon: Cpu, value: "v3.1.4", ok: true },
    { label: "Network", icon: Signal, value: "98ms", ok: true },
    { label: "Power Grid", icon: Battery, value: "94%", ok: true },
    { label: "Sensor Array", icon: Thermometer, value: tick % 3 === 0 ? "Warning" : "Active", ok: tick % 3 !== 0 },
  ];

  return (
    <GlassCard className="p-5" delay={0.4}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          System Status Monitor
        </h3>
        <div className="text-[10px] font-mono text-white/40">Live • {new Date().toLocaleTimeString()}</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {sensors.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className={cn(
              "flex items-center gap-3 p-3 rounded-xl border transition-all",
              s.ok ? "bg-emerald-500/5 border-emerald-500/10" : "bg-yellow-500/10 border-yellow-500/30 animate-pulse"
            )}>
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                s.ok ? "bg-emerald-500/10" : "bg-yellow-500/20")}>
                <Icon className={cn("w-4 h-4", s.ok ? "text-emerald-400" : "text-yellow-400")} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-white/40 truncate">{s.label}</div>
                <div className={cn("font-mono text-xs font-bold", s.ok ? "text-emerald-400" : "text-yellow-400")}>{s.value}</div>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}

/* ────────────────────────────────────────────
   AI INSIGHTS
──────────────────────────────────────────── */
function AIInsights({ liveRoutes }: { liveRoutes: any[] }) {
  const insights = liveRoutes?.slice(0, 4).map(r => {
    if (r.status === "critical") return { icon: "🔴", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", msg: `Delay expected by ${r.delayMinutes} min — Route ${r.busNumber}`, rec: "Deploy backup unit immediately" };
    if (r.status === "delayed") return { icon: "🟡", color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20", msg: `Route ${r.busNumber} running ${r.delayMinutes}m behind`, rec: "Monitor and notify passengers" };
    if (r.status === "early") return { icon: "🟣", color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20", msg: `Route ${r.busNumber} arriving ${Math.abs(r.delayMinutes)}m early`, rec: "Hold at next major stop" };
    return { icon: "🟢", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", msg: `Route ${r.busNumber} on schedule — ${r.confidencePercent}% confidence`, rec: "System performing optimally" };
  }) ?? [];

  return (
    <GlassCard className="p-5" delay={0.45}>
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-yellow-400" />
        <h3 className="font-bold text-sm">AI Insights & Recommendations</h3>
      </div>
      <div className="space-y-2.5">
        {insights.map((ins, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
            className={cn("p-3 rounded-xl border", ins.bg)}>
            <div className="flex items-start gap-2.5">
              <span className="text-base mt-0.5 shrink-0">{ins.icon}</span>
              <div className="min-w-0">
                <p className={cn("text-sm font-medium", ins.color)}>{ins.msg}</p>
                <p className="text-[11px] text-white/40 mt-0.5 flex items-center gap-1">
                  <ArrowRight className="w-3 h-3 shrink-0" />
                  {ins.rec}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}

/* ────────────────────────────────────────────
   MAIN CHART
──────────────────────────────────────────── */
function PerformanceChart({ timeline }: { timeline: any[] }) {
  return (
    <GlassCard className="p-5 md:p-6 flex flex-col" delay={0.15}>
      <div className="flex justify-between items-center mb-5">
        <h2 className="font-display text-base font-bold flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          Real-Time vs Predicted Timeline
        </h2>
        <div className="flex gap-4 text-[11px] font-mono">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-primary rounded" style={{ boxShadow: "0 0 4px #06B6D4" }} />
            Actual
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-secondary rounded border-dashed" style={{ boxShadow: "0 0 4px #8B5CF6" }} />
            AI Predicted
          </div>
        </div>
      </div>
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={timeline ?? []} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="label" stroke="rgba(255,255,255,0.25)" fontSize={11} tickLine={false} axisLine={false} interval={2} />
            <YAxis stroke="rgba(255,255,255,0.25)" fontSize={11} tickLine={false} axisLine={false} unit="m" />
            <RechartsTooltip
              contentStyle={{ backgroundColor: "rgba(8,12,20,0.95)", borderColor: "rgba(255,255,255,0.08)", borderRadius: "10px", fontFamily: "monospace", fontSize: 12 }}
              labelStyle={{ color: "rgba(255,255,255,0.6)", marginBottom: 4 }}
            />
            <ReferenceLine x="08:00" stroke="rgba(255,255,255,0.15)" strokeDasharray="4 3" label={{ value: "NOW", fill: "rgba(255,255,255,0.3)", fontSize: 9 }} />
            <Area type="monotone" dataKey="actual" stroke="#06B6D4" strokeWidth={2.5} fill="url(#actualGrad)" dot={false} activeDot={{ r: 5, fill: "#06B6D4" }} />
            <Area type="monotone" dataKey="predicted" stroke="#8B5CF6" strokeWidth={2.5} strokeDasharray="6 3" fill="url(#predGrad)" dot={false} activeDot={{ r: 5, fill: "#8B5CF6" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

/* ────────────────────────────────────────────
   SUMMARY MINI-CARDS
──────────────────────────────────────────── */
function SummaryCards({ summary }: { summary: any }) {
  const cards = [
    { icon: Bus, label: "Active Routes", value: `${summary?.activeRoutes ?? "--"}/${summary?.totalRoutes ?? "--"}`, color: "text-primary" },
    { icon: Clock, label: "Avg Delay", value: `${summary?.avgDelayMinutes ?? "--"}m`, color: summary?.avgDelayMinutes > 8 ? "text-red-400" : "text-emerald-400" },
    { icon: CheckCircle2, label: "On-Time Rate", value: `${summary?.onTimePercent ?? "--"}%`, color: "text-emerald-400" },
    { icon: AlertTriangle, label: "Active Alerts", value: `${summary?.criticalAlerts ?? "--"}`, color: summary?.criticalAlerts > 2 ? "text-red-400" : "text-yellow-400" },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <GlassCard key={i} className="p-4 flex flex-col gap-2" hoverEffect delay={0.05 * i}>
            <Icon className={cn("w-4 h-4", c.color)} />
            <div>
              <div className={cn("text-2xl font-mono font-black", c.color)}>{c.value}</div>
              <div className="text-[10px] uppercase tracking-wider text-white/40 mt-0.5">{c.label}</div>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}

/* ────────────────────────────────────────────
   LIVE ROUTE CARDS
──────────────────────────────────────────── */
function LiveRouteMatrix({ liveRoutes }: { liveRoutes: any[] }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <Activity className="w-5 h-5 text-secondary" />
          Live Route Matrix
        </h2>
        <StatusBadge status="Live Updates" className="bg-white/5 border-white/10 text-[10px]" pulse />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {liveRoutes?.map((route, i) => (
          <GlassCard key={route.routeId} className="p-4 flex flex-col gap-3" hoverEffect delay={0.06 * i}>
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-mono text-base font-bold text-white">{route.busNumber}</span>
                  <StatusBadge status={route.status} />
                </div>
                <p className="text-xs text-white/60 line-clamp-1">{route.routeName}</p>
              </div>
              <div className={cn("text-xl font-mono font-black", route.delayMinutes > 5 ? "text-red-400" : route.delayMinutes < -1 ? "text-violet-400" : "text-emerald-400")}>
                {route.delayMinutes > 0 ? "+" : ""}{route.delayMinutes}<span className="text-xs font-normal">m</span>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-white/40">Next Stop</span>
                <span className="text-white/80 font-medium truncate max-w-[120px] text-right">{route.nextStop}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Arrival</span>
                <span className="font-mono text-primary">{formatTime(route.predictedArrival)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Occupancy</span>
                <span className="font-mono text-white/70">{route.occupancyPercent}%</span>
              </div>
            </div>
            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${route.confidencePercent}%` }}
                transition={{ duration: 1.2, delay: 0.3 + i * 0.05 }}
                className={cn("h-full rounded-full", route.confidencePercent > 90 ? "bg-primary" : "bg-secondary")}
              />
            </div>
            <div className="text-[10px] text-white/30 font-mono text-right">{route.confidencePercent}% confidence</div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   PAGE
──────────────────────────────────────────── */
export default function Dashboard() {
  const { data: summary, isLoading } = useGetPredictionSummary({ query: { refetchInterval: 10000 } });
  const { data: timeline } = useGetPredictionTimeline({ query: { refetchInterval: 30000 } });
  const { data: liveRoutes } = useGetLivePredictions({ query: { refetchInterval: 10000 } });

  if (isLoading) {
    return (
      <div className="p-6 md:p-10 flex flex-col gap-5">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-[1600px] mx-auto space-y-5 pb-24 md:pb-6">

      {/* Top bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black flex items-center gap-2.5">
            NEXUS <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">CORE</span>
            <Zap className="w-5 h-5 text-primary fill-primary/20 animate-pulse" />
          </h1>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/40 mt-0.5">
            Predictive Transit Intelligence · Live Feed
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-white/40 uppercase tracking-wider">Last Update</p>
            <p className="font-mono text-sm font-medium">{formatTime(summary?.lastUpdated)}</p>
          </div>
          <StatusBadge status={summary?.systemStatus ?? "active"} pulse />
        </div>
      </div>

      {/* HERO — Prediction Engine */}
      <PredictionHero summary={summary} liveRoutes={liveRoutes ?? []} />

      {/* Summary stat cards */}
      <SummaryCards summary={summary} />

      {/* Chart + Timeline slider (2 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <PerformanceChart timeline={timeline ?? []} />
          <TimelineSlider timeline={timeline ?? []} />
        </div>
        <div className="flex flex-col gap-5">
          <WhatIfSimulator />
        </div>
      </div>

      {/* AI Insights + System Status (2 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AIInsights liveRoutes={liveRoutes ?? []} />
        <SystemStatusMonitor />
      </div>

      {/* Live Route Matrix */}
      <LiveRouteMatrix liveRoutes={liveRoutes ?? []} />
    </div>
  );
}
