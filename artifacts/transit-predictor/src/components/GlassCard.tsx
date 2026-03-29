import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: "none" | "cyan" | "violet" | "red" | "green" | "yellow";
  hoverEffect?: boolean;
  delay?: number;
}

export function GlassCard({ children, className, glow = "none", hoverEffect = false, delay = 0 }: GlassCardProps) {
  const glowClasses = {
    none: "",
    cyan: "glow-cyan border-primary/30",
    violet: "glow-violet border-secondary/30",
    red: "glow-red border-destructive/30",
    green: "glow-green border-success/30",
    yellow: "glow-yellow border-warning/30",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={cn(
        "glass rounded-2xl relative overflow-hidden",
        glow !== "none" && glowClasses[glow],
        hoverEffect && "transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-white/20",
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-50 pointer-events-none" />
      {children}
    </motion.div>
  );
}
