import { useGetLivePredictions } from "@workspace/api-client-react";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { formatTime, cn } from "@/lib/utils";
import { useState } from "react";
import { Search, Filter, ArrowRight, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { RoutePredictionStatus } from "@workspace/api-client-react";

export default function Predictions() {
  const { data: routes, isLoading } = useGetLivePredictions({ query: { refetchInterval: 10000 } });
  const [filter, setFilter] = useState<RoutePredictionStatus | 'all'>('all');
  const [search, setSearch] = useState("");

  const filteredRoutes = routes?.filter(r => {
    if (filter !== 'all' && r.status !== filter) return false;
    if (search && !r.routeName.toLowerCase().includes(search.toLowerCase()) && !r.busNumber.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-4 md:p-8 max-w-[1200px] mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Live Predictions</h1>
        <p className="text-muted-foreground">Real-time status matrix for all active transit vectors.</p>
      </div>

      {/* Toolbar */}
      <GlassCard className="p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search vectors..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-mono"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
          {(['all', 'on-time', 'delayed', 'critical', 'early'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-200 border",
                filter === f 
                  ? "bg-primary/20 text-primary border-primary/50 glow-cyan" 
                  : "bg-white/5 text-muted-foreground border-transparent hover:bg-white/10 hover:text-white"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* List */}
      <div className="space-y-4">
        <AnimatePresence>
          {isLoading ? (
             [1,2,3,4].map(i => (
               <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />
             ))
          ) : filteredRoutes?.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              No vectors match current criteria.
            </div>
          ) : (
            filteredRoutes?.map((route, i) => (
              <motion.div
                key={route.routeId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <GlassCard hoverEffect className="p-4 md:p-6 flex flex-col md:flex-row gap-6 items-center">
                  
                  {/* Left: Identity */}
                  <div className="flex items-center gap-4 w-full md:w-auto md:min-w-[200px]">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center font-mono font-black text-lg border",
                      route.status === 'critical' ? "bg-destructive/20 border-destructive/50 text-destructive glow-red" :
                      route.status === 'delayed' ? "bg-warning/20 border-warning/50 text-warning glow-yellow" :
                      "bg-white/10 border-white/20 text-white"
                    )}>
                      {route.busNumber}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{route.routeName}</h3>
                      <StatusBadge status={route.status} className="mt-1" />
                    </div>
                  </div>

                  {/* Middle: Route Progress */}
                  <div className="flex-1 w-full flex items-center justify-between gap-4 px-4 py-2 bg-black/20 rounded-xl border border-white/5">
                    <div className="text-sm">
                      <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Current</p>
                      <p className="font-medium truncate max-w-[100px] sm:max-w-[150px]">{route.currentStop}</p>
                    </div>
                    
                    <div className="flex-1 flex items-center px-4">
                      <div className="h-px bg-white/20 flex-1 relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2">
                          <ArrowRight className="w-4 h-4 text-primary" />
                        </div>
                      </div>
                    </div>

                    <div className="text-sm text-right">
                      <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Next</p>
                      <p className="font-medium truncate max-w-[100px] sm:max-w-[150px]">{route.nextStop}</p>
                    </div>
                  </div>

                  {/* Right: Metrics */}
                  <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-center">
                      <p className="text-muted-foreground text-[10px] uppercase tracking-wider mb-1">Arrival</p>
                      <p className="font-mono text-lg font-bold text-primary">{formatTime(route.predictedArrival)}</p>
                    </div>
                    <div className="text-center hidden sm:block">
                      <p className="text-muted-foreground text-[10px] uppercase tracking-wider mb-1">Occupancy</p>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4 text-white/60" />
                        <p className="font-mono font-medium">{route.occupancyPercent}%</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-muted-foreground text-[10px] uppercase tracking-wider mb-1">Delay</p>
                      <p className={cn(
                        "font-mono text-2xl font-black",
                        route.delayMinutes > 5 ? "text-destructive" : "text-success"
                      )}>
                        {route.delayMinutes > 0 ? '+' : ''}{route.delayMinutes}m
                      </p>
                    </div>
                  </div>

                </GlassCard>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
