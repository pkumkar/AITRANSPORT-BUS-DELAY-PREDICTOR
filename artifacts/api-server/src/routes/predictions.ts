import { Router, type IRouter } from "express";

const router: IRouter = Router();

const routes = [
  { id: "R001", name: "Central - Airport Express", number: "101", origin: "Central Bus Terminal", destination: "International Airport" },
  { id: "R002", name: "Harbor - Tech Park", number: "204", origin: "Harbor District", destination: "Tech Park East" },
  { id: "R003", name: "University Loop", number: "305", origin: "University Main Gate", destination: "University Main Gate" },
  { id: "R004", name: "Downtown - North Quarter", number: "412", origin: "City Hall", destination: "North Quarter Mall" },
  { id: "R005", name: "South Bay Express", number: "518", origin: "South Bay Terminal", destination: "Commercial Street" },
  { id: "R006", name: "Industrial Zone Shuttle", number: "620", origin: "Industrial Zone A", destination: "Industrial Zone D" },
  { id: "R007", name: "Hospital Circuit", number: "705", origin: "Central Hospital", destination: "Specialist Clinic" },
  { id: "R008", name: "Old Town Heritage", number: "808", origin: "Heritage Square", destination: "Museum District" },
];

const stops = [
  "Main Terminal", "City Centre", "Market Square", "Park & Ride", "Junction Hub",
  "East Gate", "West End", "North Station", "South Pier", "Tech Plaza"
];

function getStatus(delay: number): "on-time" | "delayed" | "critical" | "early" {
  if (delay < -2) return "early";
  if (delay <= 3) return "on-time";
  if (delay <= 10) return "delayed";
  return "critical";
}

function formatTime(offsetMinutes: number): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() + offsetMinutes);
  return now.toISOString();
}

function seedRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

router.get("/live", (_req, res) => {
  const now = Date.now();
  const minuteSeed = Math.floor(now / 60000);

  const predictions = routes.map((route, i) => {
    const base = seedRandom(minuteSeed + i * 17);
    const delayMinutes = Math.round((base * 24 - 6) * 10) / 10;
    const confidence = Math.round(72 + seedRandom(minuteSeed + i * 31) * 26);
    const stopIdx = Math.floor(seedRandom(minuteSeed + i * 43) * stops.length);
    const passengers = Math.round(20 + seedRandom(minuteSeed + i * 59) * 60);

    return {
      routeId: route.id,
      routeName: route.name,
      busNumber: route.number,
      currentStop: stops[stopIdx],
      nextStop: stops[(stopIdx + 1) % stops.length],
      scheduledArrival: formatTime(5 + i * 3),
      predictedArrival: formatTime(5 + i * 3 + delayMinutes),
      delayMinutes,
      confidencePercent: confidence,
      status: getStatus(delayMinutes),
      passengers,
      occupancyPercent: Math.round((passengers / 80) * 100),
    };
  });

  res.json(predictions);
});

router.get("/summary", (_req, res) => {
  const now = Date.now();
  const minuteSeed = Math.floor(now / 60000);

  const onTimePercent = Math.round(62 + seedRandom(minuteSeed) * 28);
  const avgDelay = Math.round((1 + seedRandom(minuteSeed + 7) * 8) * 10) / 10;
  const accuracy = Math.round(85 + seedRandom(minuteSeed + 13) * 12);
  const criticalAlerts = Math.floor(seedRandom(minuteSeed + 19) * 4);

  const statuses = ["active", "predicting", "warning"] as const;
  const statusIdx = criticalAlerts > 2 ? 2 : criticalAlerts > 0 ? 1 : 0;

  res.json({
    totalRoutes: routes.length,
    activeRoutes: Math.floor(6 + seedRandom(minuteSeed + 23) * 3),
    onTimePercent,
    avgDelayMinutes: avgDelay,
    criticalAlerts,
    predictionAccuracy: accuracy,
    systemStatus: statuses[statusIdx],
    lastUpdated: new Date().toISOString(),
  });
});

router.get("/timeline", (_req, res) => {
  const now = new Date();
  const points = [];

  for (let i = -12; i <= 6; i++) {
    const t = new Date(now);
    t.setHours(t.getHours() + i);
    const isFuture = i > 0;

    const seed = Math.floor(t.getTime() / 3600000);
    const actual = isFuture ? 0 : Math.round((2 + seedRandom(seed) * 12) * 10) / 10;
    const predicted = Math.round((1.5 + seedRandom(seed + 100) * 11) * 10) / 10;

    const h = t.getHours();
    const label = `${h.toString().padStart(2, "0")}:00`;

    points.push({ timestamp: t.toISOString(), actual, predicted, label, isFuture });
  }

  res.json(points);
});

export default router;
