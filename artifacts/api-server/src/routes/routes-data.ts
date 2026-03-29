import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/", (_req, res) => {
  const busRoutes = [
    { id: "R001", name: "Central - Airport Express", number: "101", origin: "Central Bus Terminal", destination: "International Airport", stops: 14, frequency: 15, isActive: true },
    { id: "R002", name: "Harbor - Tech Park", number: "204", origin: "Harbor District", destination: "Tech Park East", stops: 22, frequency: 20, isActive: true },
    { id: "R003", name: "University Loop", number: "305", origin: "University Main Gate", destination: "University Main Gate", stops: 18, frequency: 10, isActive: true },
    { id: "R004", name: "Downtown - North Quarter", number: "412", origin: "City Hall", destination: "North Quarter Mall", stops: 12, frequency: 12, isActive: true },
    { id: "R005", name: "South Bay Express", number: "518", origin: "South Bay Terminal", destination: "Commercial Street", stops: 8, frequency: 25, isActive: true },
    { id: "R006", name: "Industrial Zone Shuttle", number: "620", origin: "Industrial Zone A", destination: "Industrial Zone D", stops: 6, frequency: 30, isActive: false },
    { id: "R007", name: "Hospital Circuit", number: "705", origin: "Central Hospital", destination: "Specialist Clinic", stops: 10, frequency: 15, isActive: true },
    { id: "R008", name: "Old Town Heritage", number: "808", origin: "Heritage Square", destination: "Museum District", stops: 16, frequency: 20, isActive: true },
  ];
  res.json(busRoutes);
});

export default router;
