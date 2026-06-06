import express from "express";
import { createSOS, getSOS, deleteSOS, updateSOSStatus } from "../controllers/sosController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createSOS); 
router.get("/", protect, getSOS); 
router.put("/:id", protect, updateSOSStatus);
router.delete("/:id", protect, deleteSOS);

export default router;
