import { Bot, Sparkles, X, Mic, MicOff, Send } from "lucide-react";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const VOICE_QUERIES = [
  "Next event kab hoga?",
  "Route 101 ka delay kya hai?",
  "Kaunsa bus late hai?",
  "System ki accuracy batao",
  "Critical alerts dikhao",
];

const AI_RESPONSES: Record<string, string> = {
  "Next event kab hoga?": "🔮 AI Prediction: Route 101 (Airport Express) will arrive in approximately 8 minutes. Current confidence: 91%. A 6-minute delay is expected due to traffic at Central Junction.",
  "Route 101 ka delay kya hai?": "📡 Route 101 (Central-Airport Express) shows a predicted delay of +6 to +9 minutes. AI recommends dispatching Bus 101-B from standby position.",
  "Kaunsa bus late hai?": "⚠️ Currently 3 buses show delays: Route 101 (+9m critical), Route 518 (+11m critical), Route 412 (+1m minor). Routes 204, 305, 705, 808 are on-time.",
  "System ki accuracy batao": "✅ Current AI prediction accuracy: 91.4% overall. Last 7-day accuracy: 93.1%. Model version: 3.1.4 — performing at peak efficiency.",
  "Critical alerts dikhao": "🔴 2 Critical Alerts:\n1. Route 101 — 18-min delay, traffic congestion at Central Junction\n2. Route 518 — Road works on Coastal Road causing +11m delay.\nAI recommends immediate dispatch of backup units.",
};

const SUGGESTIONS = [
  "Next event kab hoga?",
  "Kaunsa bus late hai?",
  "System ki accuracy batao",
];

export function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    { role: "ai", text: "👋 Namaste! I'm NEXUS AI. Ask me anything about routes, delays, or predictions — in English or Hindi!" }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const messagesEnd = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => messagesEnd.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg = text.trim();
    setMessages(m => [...m, { role: "user", text: userMsg }]);
    setInput("");
    setTyping(true);
    scrollToBottom();

    setTimeout(() => {
      const response = AI_RESPONSES[userMsg] ??
        `🤖 Analyzing your query: "${userMsg}"...\n\nBased on current data, all major routes are being monitored. AI confidence is at 91.4%. Would you like me to check a specific route or time window?`;
      setMessages(m => [...m, { role: "ai", text: response }]);
      setTyping(false);
      scrollToBottom();
    }, 1200);
  };

  const handleVoice = () => {
    setIsListening(true);
    const random = VOICE_QUERIES[Math.floor(Math.random() * VOICE_QUERIES.length)];
    setTimeout(() => {
      setIsListening(false);
      setInput(random);
    }, 1800);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-[600] md:bottom-6 md:right-6 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="mb-4 w-80 glass rounded-2xl border border-primary/30 overflow-hidden"
            style={{ boxShadow: "0 0 30px rgba(6,182,212,0.15)" }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-primary/5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-primary flex items-center gap-1.5">
                  NEXUS AI
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <div className="text-[10px] text-white/40 font-mono">Transit Intelligence Assistant</div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/30 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="h-64 overflow-y-auto px-3 py-3 space-y-3 scrollbar-thin">
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-line",
                    msg.role === "user"
                      ? "bg-primary/20 text-white border border-primary/30"
                      : "bg-white/5 text-white/80 border border-white/10"
                  )}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 flex gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div key={i} animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
                        className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEnd} />
            </div>

            {/* Suggestions */}
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => sendMessage(s)}
                  className="text-[10px] px-2 py-1 rounded-full bg-white/5 border border-white/10 text-white/50 hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all font-mono">
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="px-3 pb-3 flex gap-2">
              <button onClick={handleVoice} disabled={isListening}
                className={cn(
                  "w-9 h-9 rounded-xl flex items-center justify-center border transition-all shrink-0",
                  isListening ? "bg-red-500/20 border-red-500/40 text-red-400 animate-pulse" : "bg-white/5 border-white/10 text-white/40 hover:text-primary hover:border-primary/30"
                )}>
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder={isListening ? "Listening…" : "Ask anything…"}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all font-mono"
              />
              <button onClick={() => sendMessage(input)} disabled={!input.trim()}
                className="w-9 h-9 rounded-xl flex items-center justify-center bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0">
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        onClick={() => setIsOpen(o => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 relative",
          isOpen
            ? "bg-muted border border-white/10 text-white/60"
            : "bg-gradient-to-br from-primary to-secondary text-white"
        )}
        style={isOpen ? {} : { boxShadow: "0 0 24px rgba(6,182,212,0.5), 0 0 48px rgba(6,182,212,0.2)" }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-6 h-6" />
            </motion.span>
          ) : (
            <motion.span key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Bot className="w-6 h-6" />
            </motion.span>
          )}
        </AnimatePresence>
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-background animate-pulse" />
        )}
      </motion.button>
    </div>
  );
}
