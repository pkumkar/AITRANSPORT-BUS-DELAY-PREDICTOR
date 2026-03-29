import { Bot, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-20 right-6 z-50 md:bottom-8 md:right-8 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="mb-4 w-72 glass-panel p-4 rounded-2xl border border-primary/30 glow-cyan relative"
          >
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="font-display font-semibold text-primary">Nexus AI Insights</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Based on current traffic patterns, Route 42 is likely to experience an unpredicted 15m delay in the next hour. I recommend deploying a backup unit from Sector 7.
            </p>
            <button className="mt-4 w-full py-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/50 rounded-lg text-sm font-semibold transition-all">
              Execute Recommendation
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300",
          isOpen 
            ? "bg-muted text-muted-foreground border border-white/10" 
            : "bg-primary text-primary-foreground glow-cyan animate-pulse-ring relative"
        )}
      >
        <Bot className="w-6 h-6" />
      </button>
    </div>
  );
}
