import { GlassCard } from "@/components/GlassCard";
import { UserCircle2, Settings, Shield, Zap, LogOut } from "lucide-react";
import { motion } from "framer-motion";

export default function Profile() {
  return (
    <div className="p-4 md:p-8 max-w-[800px] mx-auto space-y-6">
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row gap-6 items-center md:items-start mb-8"
      >
        <div className="w-32 h-32 rounded-full border-2 border-primary p-1 relative">
          <div className="absolute inset-0 rounded-full border border-primary glow-cyan animate-pulse-ring pointer-events-none" />
          <img 
            src={`${import.meta.env.BASE_URL}images/avatar.png`} 
            alt="Operator Avatar" 
            className="w-full h-full rounded-full object-cover"
          />
        </div>
        <div className="text-center md:text-left pt-2">
          <h1 className="text-3xl font-display font-bold text-white mb-1">Commander J. Vance</h1>
          <p className="text-primary font-mono text-sm mb-4">Level 4 Dispatch Operator</p>
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            <span className="px-3 py-1 rounded bg-white/10 text-xs font-medium border border-white/20 text-white/80">Sector 7</span>
            <span className="px-3 py-1 rounded bg-success/20 text-xs font-medium border border-success/30 text-success">Auth: Verified</span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: Settings, label: "System Config", desc: "UI & Preference tuning" },
          { icon: Shield, label: "Security", desc: "Access logs & 2FA" },
          { icon: Zap, label: "API Keys", desc: "Manage integration tokens" },
        ].map((item, i) => (
          <GlassCard key={i} className="p-5 cursor-pointer" hoverEffect delay={0.2 + i * 0.1}>
            <item.icon className="w-6 h-6 text-primary mb-3" />
            <h3 className="font-bold text-white mb-1">{item.label}</h3>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-6 mt-8" delay={0.5}>
        <h2 className="text-xl font-display font-bold mb-4">Notification Preferences</h2>
        <div className="space-y-4">
          {[
            { id: 'p1', title: 'Critical Delays (>15m)', checked: true },
            { id: 'p2', title: 'Route Anomalies', checked: true },
            { id: 'p3', title: 'Daily Analytics Summary', checked: false },
          ].map(pref => (
            <div key={pref.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
              <span className="font-medium">{pref.title}</span>
              <div className="relative inline-block w-12 h-6 rounded-full bg-black/50 border border-white/20">
                <input type="checkbox" className="peer opacity-0 w-0 h-0" defaultChecked={pref.checked} id={pref.id} />
                <label 
                  htmlFor={pref.id}
                  className="absolute cursor-pointer top-0 left-0 right-0 bottom-0 rounded-full transition-all duration-300 peer-checked:bg-primary/50 peer-checked:glow-cyan before:content-[''] before:absolute before:left-1 before:bottom-1 before:w-4 before:h-4 before:bg-white before:rounded-full before:transition-all before:duration-300 peer-checked:before:translate-x-6"
                />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="flex justify-center mt-12">
        <button className="flex items-center gap-2 px-6 py-3 rounded-xl bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20 hover:glow-red transition-all font-bold tracking-wider text-sm uppercase">
          <LogOut className="w-4 h-4" /> End Session
        </button>
      </div>
    </div>
  );
}
