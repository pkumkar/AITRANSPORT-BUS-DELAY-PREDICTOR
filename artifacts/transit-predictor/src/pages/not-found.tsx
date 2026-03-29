import { Link } from "wouter";
import { GlassCard } from "@/components/GlassCard";
import { AlertOctagon } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      <GlassCard className="max-w-md w-full p-8 text-center" glow="red">
        <AlertOctagon className="w-16 h-16 text-destructive mx-auto mb-6" />
        <h1 className="text-4xl font-display font-black text-white mb-2">404</h1>
        <p className="text-muted-foreground font-mono mb-8">Route vector not found in system matrix.</p>
        <Link 
          href="/" 
          className="inline-flex px-6 py-3 rounded-xl bg-primary/20 text-primary border border-primary/50 hover:bg-primary/30 glow-cyan transition-all font-bold tracking-wider text-sm uppercase"
        >
          Return to Core
        </Link>
      </GlassCard>
    </div>
  );
}
