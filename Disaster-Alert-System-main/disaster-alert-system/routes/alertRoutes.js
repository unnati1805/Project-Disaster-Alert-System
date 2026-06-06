import express from "express";
import { 
  getAlerts, 
  createAlert, 
  deleteAlert 
} from "../controllers/alertController.js";

import { protectOrInternal } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET all alerts
router.get("/", getAlerts);

// POST new alert (internal + normal user)
router.post("/", protectOrInternal, createAlert);

// DELETE alert
router.delete("/:id", protectOrInternal, deleteAlert);

export default router;
