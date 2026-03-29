import { useGetAnalyticsTrends, useGetPredictionAccuracy } from "@workspace/api-client-react";
import { GlassCard } from "@/components/GlassCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { Activity, Target, Clock, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Analytics() {
  const { data: trends, isLoading: loadingTrends } = useGetAnalyticsTrends({});
  const { data: accuracy, isLoading: loadingAccuracy } = useGetPredictionAccuracy();

  const loading = loadingTrends || loadingAccuracy;

  if (loading) {
    return <div className="p-8 text-center text-primary font-mono animate-pulse">Initializing Analytics Engine...</div>;
  }

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Historical Analytics</h1>
        <p className="text-muted-foreground">Deep learning model performance and system trends.</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Overall Accuracy", value: `${accuracy?.overall}%`, icon: Target, glow: "cyan" },
          { label: "7-Day Accuracy", value: `${accuracy?.last7Days}%`, icon: Activity, glow: "none" },
          { label: "30-Day Accuracy", value: `${accuracy?.last30Days}%`, icon: Activity, glow: "none" },
          { label: "Model Health", value: "Optimal", icon: AlertCircle, glow: "violet" },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={i} glow={stat.glow as any} className="p-6 flex items-center gap-4" delay={i * 0.1}>
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{stat.label}</p>
                <p className="text-2xl font-mono font-bold text-white">{stat.value}</p>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Trend Chart */}
        <GlassCard className="p-6" delay={0.4}>
          <h2 className="font-display text-xl font-bold mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 text-secondary" />
            14-Day Delay Averages
          </h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends?.daily || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} unit="m" />
                <RechartsTooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="avgDelay" radius={[4, 4, 0, 0]}>
                  {trends?.daily.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.avgDelay > 15 ? '#FF4466' : entry.avgDelay > 10 ? '#FFD700' : '#06B6D4'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Hourly Heatmap/Bar */}
        <GlassCard className="p-6" delay={0.5}>
          <h2 className="font-display text-xl font-bold mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Time of Day Distribution
          </h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends?.hourly || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="label" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="onTimePercent" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Accuracy Table */}
      <GlassCard className="p-6" delay={0.6}>
        <h2 className="font-display text-xl font-bold mb-6">Vector Prediction Accuracy</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-3 px-4 font-medium">Route ID</th>
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Predictions Made</th>
                <th className="py-3 px-4 font-medium text-right">Accuracy Rate</th>
              </tr>
            </thead>
            <tbody>
              {accuracy?.byRoute.map((route, i) => (
                <motion.tr 
                  key={route.routeId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.05 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="py-4 px-4 font-mono text-sm text-white/80">{route.routeId}</td>
                  <td className="py-4 px-4 font-medium">{route.routeName}</td>
                  <td className="py-4 px-4 font-mono text-sm">{route.totalPredictions.toLocaleString()}</td>
                  <td className="py-4 px-4 text-right">
                    <span className="font-mono font-bold text-primary glow-text-cyan">{route.accuracy}%</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
