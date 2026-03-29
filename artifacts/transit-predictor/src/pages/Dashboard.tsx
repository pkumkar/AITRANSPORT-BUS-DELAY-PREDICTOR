import { useGetPredictionSummary, useGetPredictionTimeline, useGetLivePredictions } from "@workspace/api-client-react";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { CircularProgress } from "@/components/CircularProgress";
import { Activity, Clock, Bus, TrendingUp, Zap } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { formatTime, cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetPredictionSummary({ query: { refetchInterval: 10000 } });
  const { data: timeline } = useGetPredictionTimeline({ query: { refetchInterval: 10000 } });
  const { data: liveRoutes } = useGetLivePredictions({ query: { refetchInterval: 10000 } });

  const now = new Date();
  
  if (loadingSummary) {
    return (
      <div className="p-6 md:p-10 flex flex-col gap-6">
        <div className="h-10 w-48 bg-white/5 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-white/5 rounded-2xl animate-pulse" />
          <div className="h-96 bg-white/5 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  const criticalRoutes = liveRoutes?.filter(r => r.status === 'critical') || [];

  return (
    <div className="p-4 md:p-8 max-w-[1600px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-black mb-2 flex items-center gap-3">
            NEXUS <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">CORE</span>
            <SparkleIcon />
          </h1>
          <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest">
            Predictive Transit Analytics • Live
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Last Update</p>
            <p className="font-mono font-medium">{formatTime(summary?.lastUpdated)}</p>
          </div>
          <StatusBadge status={summary?.systemStatus || 'active'} pulse />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Chart Section */}
        <GlassCard className="lg:col-span-8 p-6 flex flex-col scanline-effect" delay={0.1}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              System Performance Timeline
            </h2>
            <div className="flex gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary glow-cyan"></div> Actual</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-secondary glow-violet"></div> Predicted</div>
            </div>
          </div>
          
          <div className="flex-1 min-h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeline || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="label" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} unit="m" />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ fontFamily: 'monospace' }}
                />
                <ReferenceLine x="Now" stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
                <Line type="monotone" dataKey="actual" stroke="#06B6D4" strokeWidth={3} dot={{ r: 4, fill: "#06B6D4", strokeWidth: 0 }} activeDot={{ r: 6, fill: "#fff" }} />
                <Line type="monotone" dataKey="predicted" stroke="#8B5CF6" strokeWidth={3} strokeDasharray="5 5" dot={false} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Top Summary Cards */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <GlassCard glow="cyan" className="p-6 flex-1 flex flex-col justify-center items-center text-center" delay={0.2}>
            <h3 className="text-sm font-mono text-primary mb-4 uppercase tracking-widest">AI Accuracy</h3>
            <CircularProgress value={summary?.predictionAccuracy || 0} size={160} strokeWidth={12} color="text-primary" />
            <p className="mt-4 text-sm text-muted-foreground">Confidence level optimal.</p>
          </GlassCard>

          <div className="grid grid-cols-2 gap-4 flex-1">
            <GlassCard className="p-4 flex flex-col justify-center" hoverEffect delay={0.3}>
              <Bus className="w-5 h-5 text-muted-foreground mb-2" />
              <p className="text-3xl font-mono font-bold">{summary?.activeRoutes}/{summary?.totalRoutes}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mt-1">Active Routes</p>
            </GlassCard>
            
            <GlassCard className="p-4 flex flex-col justify-center" hoverEffect glow={summary?.avgDelayMinutes && summary.avgDelayMinutes > 10 ? "red" : "none"} delay={0.4}>
              <Clock className="w-5 h-5 text-muted-foreground mb-2" />
              <p className="text-3xl font-mono font-bold text-white">{summary?.avgDelayMinutes}<span className="text-sm text-muted-foreground">m</span></p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mt-1">Avg Delay</p>
            </GlassCard>
          </div>
        </div>

      </div>

      {/* Live Routes Section */}
      <div>
        <div className="flex justify-between items-center mb-6 mt-8">
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            <Activity className="w-6 h-6 text-secondary" />
            Live Route Matrix
          </h2>
          <StatusBadge status="Live Updates" className="bg-white/5 border-white/10" pulse />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {liveRoutes?.slice(0, 8).map((route, i) => (
            <GlassCard key={route.routeId} className="p-5 flex flex-col gap-4" hoverEffect delay={0.1 * i}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-lg font-bold text-white">{route.busNumber}</span>
                    <StatusBadge status={route.status} />
                  </div>
                  <p className="text-sm font-medium text-white/80 line-clamp-1">{route.routeName}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50">
                    +{route.delayMinutes}<span className="text-xs">m</span>
                  </p>
                </div>
              </div>
              
              <div className="space-y-2 mt-auto">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Next Stop</span>
                  <span className="font-medium text-white line-clamp-1 max-w-[120px] text-right">{route.nextStop}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Est. Arrival</span>
                  <span className="font-mono text-primary glow-text-cyan">{formatTime(route.predictedArrival)}</span>
                </div>
              </div>
              
              <div className="w-full bg-white/5 h-1.5 rounded-full mt-2 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${route.confidencePercent}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className={cn(
                    "h-full rounded-full",
                    route.confidencePercent > 90 ? "bg-primary" : "bg-secondary"
                  )}
                />
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}

function SparkleIcon() {
  return <Zap className="w-6 h-6 text-primary fill-primary/20 animate-pulse" />;
}
