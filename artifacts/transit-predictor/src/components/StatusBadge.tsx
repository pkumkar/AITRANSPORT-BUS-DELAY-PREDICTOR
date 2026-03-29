import { cn } from "@/lib/utils";
import { RoutePredictionStatus, PredictionSummarySystemStatus, SmartAlertSeverity } from "@workspace/api-client-react";

type StatusType = RoutePredictionStatus | PredictionSummarySystemStatus | SmartAlertSeverity | "active" | "early" | string;

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
  pulse?: boolean;
}

export function StatusBadge({ status, className, pulse = false }: StatusBadgeProps) {
  const lowerStatus = status.toLowerCase();
  
  let colorClass = "bg-muted text-muted-foreground border-muted-foreground/30";
  let glowClass = "";
  
  if (["on-time", "active", "low", "stable"].includes(lowerStatus)) {
    colorClass = "bg-success/10 text-success border-success/30";
    glowClass = "glow-green";
  } else if (["delayed", "warning", "medium", "risk"].includes(lowerStatus)) {
    colorClass = "bg-warning/10 text-warning border-warning/30";
    glowClass = "glow-yellow";
  } else if (["critical", "high"].includes(lowerStatus)) {
    colorClass = "bg-destructive/10 text-destructive border-destructive/30";
    glowClass = "glow-red";
  } else if (["early", "predicting", "info"].includes(lowerStatus)) {
    colorClass = "bg-primary/10 text-primary border-primary/30";
    glowClass = "glow-cyan";
  }

  return (
    <div className={cn(
      "px-2.5 py-1 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 uppercase tracking-wider font-display relative",
      colorClass,
      glowClass,
      className
    )}>
      {pulse && (
        <span className={cn("w-1.5 h-1.5 rounded-full bg-current relative animate-pulse-ring")} />
      )}
      {status.replace('-', ' ')}
    </div>
  );
}
