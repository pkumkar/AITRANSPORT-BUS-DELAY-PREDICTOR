import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useGetLivePredictions } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

// --- Simulated GPS route data for Chennai/India government buses ---
const BUS_ROUTES: Record<string, {
  name: string;
  number: string;
  color: string;
  stops: { name: string; lat: number; lng: number }[];
}> = {
  R001: {
    name: "Central - Airport Express",
    number: "101",
    color: "#06B6D4",
    stops: [
      { name: "Central Bus Terminal", lat: 13.0827, lng: 80.2707 },
      { name: "Egmore Station", lat: 13.0780, lng: 80.2612 },
      { name: "Anna Salai", lat: 13.0569, lng: 80.2425 },
      { name: "Guindy", lat: 13.0067, lng: 80.2206 },
      { name: "Pallavaram", lat: 12.9674, lng: 80.1514 },
      { name: "Chromepet", lat: 12.9516, lng: 80.1462 },
      { name: "International Airport", lat: 12.9941, lng: 80.1709 },
    ],
  },
  R002: {
    name: "Harbor - Tech Park",
    number: "204",
    color: "#8B5CF6",
    stops: [
      { name: "Harbor District", lat: 13.0920, lng: 80.2862 },
      { name: "Broadway", lat: 13.0900, lng: 80.2793 },
      { name: "Park Town", lat: 13.0843, lng: 80.2719 },
      { name: "Nungambakkam", lat: 13.0600, lng: 80.2430 },
      { name: "Thousand Lights", lat: 13.0522, lng: 80.2498 },
      { name: "Perungudi", lat: 12.9666, lng: 80.2430 },
      { name: "Tech Park East", lat: 12.9554, lng: 80.2441 },
    ],
  },
  R003: {
    name: "University Loop",
    number: "305",
    color: "#00FF9D",
    stops: [
      { name: "University Main Gate", lat: 13.0067, lng: 80.2330 },
      { name: "Kotturpuram", lat: 13.0098, lng: 80.2458 },
      { name: "Adyar Signal", lat: 13.0048, lng: 80.2564 },
      { name: "Thiruvanmiyur", lat: 12.9853, lng: 80.2582 },
      { name: "Besant Nagar", lat: 13.0002, lng: 80.2680 },
      { name: "Elliot's Beach", lat: 12.9990, lng: 80.2726 },
      { name: "University Main Gate", lat: 13.0067, lng: 80.2330 },
    ],
  },
  R004: {
    name: "Downtown - North Quarter",
    number: "412",
    color: "#FFD700",
    stops: [
      { name: "City Hall", lat: 13.0878, lng: 80.2785 },
      { name: "High Court", lat: 13.0852, lng: 80.2792 },
      { name: "Flower Bazaar", lat: 13.0892, lng: 80.2860 },
      { name: "Perambur", lat: 13.1148, lng: 80.2487 },
      { name: "Kolathur", lat: 13.1219, lng: 80.2270 },
      { name: "Villivakkam", lat: 13.1100, lng: 80.2102 },
      { name: "North Quarter Mall", lat: 13.1290, lng: 80.2000 },
    ],
  },
  R005: {
    name: "South Bay Express",
    number: "518",
    color: "#FF4466",
    stops: [
      { name: "South Bay Terminal", lat: 12.9500, lng: 80.1994 },
      { name: "Tambaram", lat: 12.9249, lng: 80.1000 },
      { name: "Chromepet", lat: 12.9516, lng: 80.1462 },
      { name: "Pallavaram", lat: 12.9674, lng: 80.1514 },
      { name: "St. Thomas Mount", lat: 12.9950, lng: 80.1698 },
      { name: "Saidapet", lat: 13.0231, lng: 80.2229 },
      { name: "Commercial Street", lat: 13.0360, lng: 80.2352 },
    ],
  },
};

// Bus icon factory based on status
function createBusIcon(color: string, status: string) {
  const glow = status === "critical" ? "#FF4466"
    : status === "delayed" ? "#FFD700"
    : status === "early" ? "#8B5CF6"
    : "#00FF9D";

  return L.divIcon({
    className: "",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `
      <div style="
        width: 36px; height: 36px;
        border-radius: 50%;
        background: rgba(8,12,20,0.9);
        border: 2.5px solid ${glow};
        box-shadow: 0 0 10px ${glow}80, inset 0 0 8px ${glow}30;
        display: flex; align-items: center; justify-content: center;
        font-size: 16px;
      ">🚌</div>
    `,
  });
}

function createStopIcon(isTerminus: boolean) {
  return L.divIcon({
    className: "",
    iconSize: isTerminus ? [14, 14] : [10, 10],
    iconAnchor: isTerminus ? [7, 7] : [5, 5],
    html: `
      <div style="
        width: ${isTerminus ? 14 : 10}px;
        height: ${isTerminus ? 14 : 10}px;
        border-radius: 50%;
        background: ${isTerminus ? "#06B6D4" : "rgba(255,255,255,0.4)"};
        border: 2px solid ${isTerminus ? "#06B6D4" : "rgba(255,255,255,0.2)"};
        box-shadow: ${isTerminus ? "0 0 8px #06B6D480" : "none"};
      "></div>
    `,
  });
}

function MapStyler() {
  const map = useMap();
  useEffect(() => {
    map.getContainer().style.background = "#080C14";
  }, [map]);
  return null;
}

function LiveBusMarker({ routeId, stops, color, prediction }: {
  routeId: string;
  stops: { name: string; lat: number; lng: number }[];
  color: string;
  prediction?: { busNumber: string; delayMinutes: number; confidencePercent: number; status: string; currentStop: string; predictedArrival: string };
}) {
  const [progress, setProgress] = useState(Math.random());

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => (p + 0.0015) % 1);
    }, 200);
    return () => clearInterval(interval);
  }, []);

  if (stops.length < 2) return null;

  const segIdx = Math.floor(progress * (stops.length - 1));
  const segFrac = (progress * (stops.length - 1)) % 1;
  const a = stops[Math.min(segIdx, stops.length - 2)];
  const b = stops[Math.min(segIdx + 1, stops.length - 1)];

  const lat = a.lat + (b.lat - a.lat) * segFrac;
  const lng = a.lng + (b.lng - a.lng) * segFrac;

  const status = prediction?.status || "on-time";
  const delay = prediction?.delayMinutes ?? 0;

  return (
    <Marker
      position={[lat, lng]}
      icon={createBusIcon(color, status)}
      zIndexOffset={1000}
    >
      <Popup>
        <div style={{ fontFamily: "monospace", background: "#0F172A", color: "#fff", borderRadius: 8, padding: "12px 16px", minWidth: 220, border: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 20 }}>🚌</span>
            <div>
              <div style={{ fontWeight: "bold", fontSize: 15, color }}>Bus {prediction?.busNumber}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 1 }}>Live Position</div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>Status</span>
              <span style={{ color: status === "critical" ? "#FF4466" : status === "delayed" ? "#FFD700" : status === "early" ? "#8B5CF6" : "#00FF9D", fontWeight: "bold", textTransform: "uppercase", fontSize: 11 }}>
                {status}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>Delay</span>
              <span style={{ color: delay > 5 ? "#FF4466" : "#00FF9D", fontWeight: "bold", fontSize: 13 }}>
                {delay > 0 ? "+" : ""}{delay}m
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>Confidence</span>
              <span style={{ color: "#06B6D4", fontWeight: "bold", fontSize: 13 }}>{prediction?.confidencePercent ?? "--"}%</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>Predicted Arrival</span>
              <span style={{ color: "#fff", fontSize: 11 }}>
                {prediction?.predictedArrival ? new Date(prediction.predictedArrival).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--"}
              </span>
            </div>
          </div>
          <div style={{ marginTop: 10, padding: "6px 10px", background: "rgba(6,182,212,0.1)", borderRadius: 6, border: "1px solid rgba(6,182,212,0.2)", fontSize: 11, color: "rgba(6,182,212,0.9)" }}>
            🤖 AI Prediction Active
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

const ROUTE_IDS = Object.keys(BUS_ROUTES);

export default function MapView() {
  const { data: predictions } = useGetLivePredictions({ query: { refetchInterval: 10000 } });
  const [activeRoutes, setActiveRoutes] = useState<Set<string>>(new Set(ROUTE_IDS));

  const predMap: Record<string, typeof predictions extends (infer T)[] | undefined ? T : never> = {};
  predictions?.forEach(p => { predMap[p.routeId] = p; });

  const toggle = (id: string) => setActiveRoutes(prev => {
    const next = new Set(prev);
    if (next.has(id)) { next.delete(id); } else { next.add(id); }
    return next;
  });

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-screen overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-4 md:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <span className="text-2xl">🗺️</span>
            Live Route Map
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Real-time bus positions with AI delay predictions</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#00FF9D] animate-pulse shadow-[0_0_6px_#00FF9D]" />
            On-time
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FFD700]" />
            Delayed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FF4466]" />
            Critical
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
            Early
          </span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Route filter sidebar */}
        <div className="absolute top-4 left-4 z-[500] flex flex-col gap-2 max-h-[calc(100%-2rem)] overflow-y-auto pr-1">
          {ROUTE_IDS.map(id => {
            const r = BUS_ROUTES[id];
            const pred = predMap[id];
            const active = activeRoutes.has(id);
            return (
              <button
                key={id}
                onClick={() => toggle(id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono text-left transition-all duration-200 border backdrop-blur-md",
                  active ? "bg-black/60 border-white/20" : "bg-black/30 border-white/10 opacity-50"
                )}
                style={{ borderLeft: `3px solid ${active ? r.color : "transparent"}` }}
              >
                <span style={{ color: r.color }} className="font-bold text-sm">{r.number}</span>
                <span className="text-white/70 hidden sm:block max-w-[100px] truncate">{r.name.split(" - ")[0]}</span>
                {pred && (
                  <span className={cn(
                    "ml-auto font-bold text-sm",
                    pred.delayMinutes > 5 ? "text-[#FF4466]" : pred.delayMinutes < -1 ? "text-[#8B5CF6]" : "text-[#00FF9D]"
                  )}>
                    {pred.delayMinutes > 0 ? "+" : ""}{pred.delayMinutes}m
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Map */}
        <MapContainer
          center={[13.0500, 80.2170]}
          zoom={12}
          style={{ width: "100%", height: "100%", background: "#080C14" }}
          zoomControl={false}
        >
          <MapStyler />
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            subdomains="abcd"
            maxZoom={20}
          />

          {ROUTE_IDS.filter(id => activeRoutes.has(id)).map(id => {
            const route = BUS_ROUTES[id];
            const coords = route.stops.map(s => [s.lat, s.lng] as [number, number]);

            return (
              <Polyline
                key={id}
                positions={coords}
                color={route.color}
                weight={3.5}
                opacity={0.85}
                dashArray="8 4"
              />
            );
          })}

          {/* Stop markers */}
          {ROUTE_IDS.filter(id => activeRoutes.has(id)).map(id => {
            const route = BUS_ROUTES[id];
            return route.stops.map((stop, i) => (
              <Marker
                key={`${id}-stop-${i}`}
                position={[stop.lat, stop.lng]}
                icon={createStopIcon(i === 0 || i === route.stops.length - 1)}
              >
                <Popup>
                  <div style={{ fontFamily: "monospace", background: "#0F172A", color: "#fff", borderRadius: 8, padding: "10px 14px", border: "1px solid rgba(255,255,255,0.1)", minWidth: 180 }}>
                    <div style={{ fontWeight: "bold", color: route.color, marginBottom: 4 }}>{stop.name}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>Route {route.number} — Stop {i + 1}/{route.stops.length}</div>
                    {(i === 0 || i === route.stops.length - 1) && (
                      <div style={{ marginTop: 6, fontSize: 11, color: "#06B6D4" }}>📍 Terminus</div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ));
          })}

          {/* Live bus markers */}
          {ROUTE_IDS.filter(id => activeRoutes.has(id)).map(id => (
            <LiveBusMarker
              key={`bus-${id}`}
              routeId={id}
              stops={BUS_ROUTES[id].stops}
              color={BUS_ROUTES[id].color}
              prediction={predMap[id]}
            />
          ))}
        </MapContainer>

        {/* Prediction panel overlay */}
        {predictions && predictions.length > 0 && (
          <div className="absolute bottom-4 right-4 z-[500] w-72 glass rounded-2xl border border-white/10 p-4 backdrop-blur-md">
            <h3 className="text-xs font-mono uppercase tracking-widest text-primary mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              AI Prediction Feed
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {predictions.map(p => (
                <div key={p.routeId} className="flex items-center justify-between text-xs bg-black/30 rounded-lg px-3 py-2 border border-white/5">
                  <div>
                    <span className="font-mono font-bold text-white">{p.busNumber}</span>
                    <span className="text-white/40 ml-1.5 text-[10px]">{p.currentStop.split(" ").slice(0, 2).join(" ")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white/50 text-[10px]">{p.confidencePercent}% conf</span>
                    <span className={cn(
                      "font-mono font-bold text-sm",
                      p.delayMinutes > 5 ? "text-[#FF4466]" : p.delayMinutes < -1 ? "text-[#8B5CF6]" : "text-[#00FF9D]"
                    )}>
                      {p.delayMinutes > 0 ? "+" : ""}{p.delayMinutes}m
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
