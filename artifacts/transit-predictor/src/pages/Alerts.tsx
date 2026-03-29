import { useGetAlerts } from "@workspace/api-client-react";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { AlertTriangle, Info, BellRing, CheckCircle2, ChevronRight } from "lucide-react";
import { formatTime } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function Alerts() {
  const { data: initialAlerts, isLoading } = useGetAlerts();
  
  // Local state for "mark as read" optimistic update
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const markAsRead = (id: string) => {
    setReadIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    // In a real app, you would fire a mutation here.
  };

  const getIcon = (type: string, severity: string) => {
    if (type === 'info') return <Info className="w-5 h-5 text-primary" />;
    if (severity === 'critical' || severity === 'high') return <AlertTriangle className="w-5 h-5 text-destructive" />;
    return <BellRing className="w-5 h-5 text-warning" />;
  };

  if (isLoading) {
    return <div className="p-8 text-center text-primary font-mono animate-pulse">Scanning Alert Matrix...</div>;
  }

  const unreadCount = initialAlerts?.filter(a => !a.isRead && !readIds.has(a.id)).length || 0;

  return (
    <div className="p-4 md:p-8 max-w-[800px] mx-auto space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">Smart Alerts</h1>
          <p className="text-muted-foreground">AI-generated operational insights and warnings.</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-mono font-black text-white">{unreadCount}</p>
          <p className="text-xs uppercase tracking-wider text-primary glow-text-cyan">Unread</p>
        </div>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {initialAlerts?.map((alert, i) => {
            const isRead = alert.isRead || readIds.has(alert.id);
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                layout
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <GlassCard 
                  className={`p-5 md:p-6 transition-all duration-500 ${isRead ? 'opacity-60 grayscale-[50%]' : ''}`}
                  glow={!isRead && alert.severity === 'critical' ? 'red' : 'none'}
                >
                  <div className="flex gap-4">
                    <div className={`mt-1 w-10 h-10 rounded-full flex items-center justify-center border ${
                      isRead ? 'bg-white/5 border-white/10' : 'bg-black/40 border-white/20'
                    }`}>
                      {getIcon(alert.type, alert.severity)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                        <div className="flex items-center gap-3">
                          <StatusBadge status={alert.severity} />
                          <span className="font-mono text-xs text-muted-foreground">{formatTime(alert.timestamp)}</span>
                        </div>
                        <div className="font-mono text-sm font-bold text-white/80 bg-white/5 px-2 py-1 rounded border border-white/10 inline-block w-fit">
                          {alert.routeName}
                        </div>
                      </div>
                      
                      <h3 className="text-lg font-medium text-white mb-2">{alert.message}</h3>
                      
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 mt-3 flex items-start gap-3">
                        <SparkleIcon className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <div>
                          <p className="text-xs uppercase text-primary font-bold tracking-wider mb-1">AI Recommendation</p>
                          <p className="text-sm text-primary/80">{alert.recommendation}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {!isRead && (
                    <div className="mt-4 flex justify-end">
                      <button 
                        onClick={() => markAsRead(alert.id)}
                        className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-muted-foreground hover:text-white transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Acknowledge
                      </button>
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SparkleIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
    </svg>
  );
}
