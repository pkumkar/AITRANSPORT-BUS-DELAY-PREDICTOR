import { Router, type IRouter } from "express";
import healthRouter from "./health";
import predictionsRouter from "./predictions";
import routesDataRouter from "./routes-data";
import alertsRouter from "./alerts";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/predictions", predictionsRouter);
router.use("/routes", routesDataRouter);
router.use("/alerts", alertsRouter);
router.use("/analytics", analyticsRouter);

export default router;
