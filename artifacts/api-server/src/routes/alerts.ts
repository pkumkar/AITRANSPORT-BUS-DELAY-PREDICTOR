import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/", (_req, res) => {
  const now = new Date();
  const alerts = [
    {
      id: "A001",
      type: "critical",
      severity: "critical",
      routeId: "R001",
      routeName: "Central - Airport Express",
      message: "Route 101 showing 18-minute delay — traffic congestion at Central Junction",
      recommendation: "Dispatch additional bus on Route 101; alert passengers via app notification",
      timestamp: new Date(now.getTime() - 4 * 60000).toISOString(),
      isRead: false,
    },
    {
      id: "A002",
      type: "anomaly",
      severity: "high",
      routeId: "R003",
      routeName: "University Loop",
      message: "Unusual passenger surge detected — 340% above average for this time slot",
      recommendation: "Consider deploying articulated bus on Route 305 for next 2 hours",
      timestamp: new Date(now.getTime() - 12 * 60000).toISOString(),
      isRead: false,
    },
    {
      id: "A003",
      type: "delay",
      severity: "medium",
      routeId: "R005",
      routeName: "South Bay Express",
      message: "Route 518 predicted 7-minute delay in next 30 minutes — road works on Coastal Road",
      recommendation: "AI suggests re-routing via Marine Drive — saves estimated 5 minutes",
      timestamp: new Date(now.getTime() - 20 * 60000).toISOString(),
      isRead: false,
    },
    {
      id: "A004",
      type: "early",
      severity: "low",
      routeId: "R007",
      routeName: "Hospital Circuit",
      message: "Route 705 running 3 minutes ahead of schedule",
      recommendation: "Hold at St. Mary's stop for 3 minutes to maintain schedule integrity",
      timestamp: new Date(now.getTime() - 35 * 60000).toISOString(),
      isRead: true,
    },
    {
      id: "A005",
      type: "info",
      severity: "low",
      routeId: "R002",
      routeName: "Harbor - Tech Park",
      message: "AI model retrained with 2,450 new data points — accuracy improved by 3.2%",
      recommendation: "No action required — system performance has improved",
      timestamp: new Date(now.getTime() - 2 * 3600000).toISOString(),
      isRead: true,
    },
    {
      id: "A006",
      type: "delay",
      severity: "medium",
      routeId: "R004",
      routeName: "Downtown - North Quarter",
      message: "Evening peak congestion anticipated — Route 412 may face 5-8 min delays from 17:30",
      recommendation: "Increase frequency to every 8 minutes during 17:00–19:00 window",
      timestamp: new Date(now.getTime() - 3 * 3600000).toISOString(),
      isRead: true,
    },
  ];
  res.json(alerts);
});

export default router;
