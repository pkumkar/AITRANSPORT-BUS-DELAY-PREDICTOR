import { Link, useLocation } from "wouter";
import { Activity, LayoutDashboard, LineChart, Bell, UserCircle2, Map } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/predictions", label: "Live", icon: Activity },
  { href: "/map", label: "Map", icon: Map },
  { href: "/analytics", label: "Trends", icon: LineChart },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/profile", label: "Profile", icon: UserCircle2 },
];

export function NavBar() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:top-0 md:bottom-auto md:h-screen md:w-20 md:border-r border-t md:border-t-0 border-white/10 glass">
      <div className="flex flex-row md:flex-col items-center justify-around md:justify-center md:gap-8 h-16 md:h-full px-4 md:px-0">
        
        {/* Logo for Desktop */}
        <div className="hidden md:flex flex-col items-center justify-center mb-auto mt-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <Activity className="w-6 h-6 text-white" />
          </div>
        </div>

        <div className="flex flex-row md:flex-col w-full md:w-auto justify-around gap-1 md:gap-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-xl transition-all duration-300 group",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-white"
                )}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-primary/10 rounded-xl border border-primary/30 glow-cyan md:block hidden" />
                )}
                {/* Mobile Active Indicator */}
                {isActive && (
                  <div className="absolute -top-3 w-8 h-1 bg-primary rounded-b-full shadow-[0_0_10px_rgba(6,182,212,0.8)] md:hidden" />
                )}
                
                <Icon className={cn("w-5 h-5 md:w-6 md:h-6 relative z-10 transition-transform duration-300", isActive && "scale-110")} />
                <span className="text-[9px] font-display uppercase tracking-wider mt-1 md:hidden relative z-10">
                  {item.label}
                </span>
                
                {/* Desktop Tooltip */}
                <div className="absolute left-20 bg-card border border-white/10 px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity hidden md:block z-50">
                  {item.label}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
