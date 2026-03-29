import { Router, type IRouter } from "express";

const router: IRouter = Router();

function seedRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

router.get("/trends", (_req, res) => {
  const daily = [];
  const now = new Date();

  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const seed = Math.floor(d.getTime() / 86400000);

    const dateStr = d.toISOString().split("T")[0];
    daily.push({
      date: dateStr,
      avgDelay: Math.round((1 + seedRandom(seed) * 10) * 10) / 10,
      onTimePercent: Math.round(60 + seedRandom(seed + 1) * 35),
      totalTrips: Math.round(180 + seedRandom(seed + 2) * 60),
      accuracy: Math.round(80 + seedRandom(seed + 3) * 18),
    });
  }

  const hourLabels = [
    "12am", "1am", "2am", "3am", "4am", "5am", "6am", "7am", "8am", "9am",
    "10am", "11am", "12pm", "1pm", "2pm", "3pm", "4pm", "5pm", "6pm", "7pm",
    "8pm", "9pm", "10pm", "11pm"
  ];

  const hourly = hourLabels.map((label, h) => {
    const isPeak = (h >= 7 && h <= 9) || (h >= 17 && h <= 19);
    const base = isPeak ? 6 : 2;
    const seed = h + 500;
    return {
      hour: h,
      avgDelay: Math.round((base + seedRandom(seed) * (isPeak ? 8 : 4)) * 10) / 10,
      onTimePercent: Math.round((isPeak ? 55 : 78) + seedRandom(seed + 50) * 20),
      label,
    };
  });

  res.json({ daily, hourly });
});

router.get("/accuracy", (_req, res) => {
  const routes = [
    { routeId: "R001", routeName: "Central - Airport Express" },
    { routeId: "R002", routeName: "Harbor - Tech Park" },
    { routeId: "R003", routeName: "University Loop" },
    { routeId: "R004", routeName: "Downtown - North Quarter" },
    { routeId: "R005", routeName: "South Bay Express" },
    { routeId: "R006", routeName: "Industrial Zone Shuttle" },
    { routeId: "R007", routeName: "Hospital Circuit" },
    { routeId: "R008", routeName: "Old Town Heritage" },
  ];

  const byRoute = routes.map((r, i) => ({
    ...r,
    accuracy: Math.round(82 + seedRandom(i * 17) * 16),
    totalPredictions: Math.round(1200 + seedRandom(i * 31) * 800),
  }));

  res.json({
    overall: 91.4,
    last7Days: 93.1,
    last30Days: 89.7,
    byRoute,
  });
});

export default router;
