import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import http from "http";
import { Server as SocketIO } from "socket.io";

import userRoutes from "./routes/userRoutes.js";
import alertRoutes from "./routes/alertRoutes.js";
import sosRoutes from "./routes/sosRoutes.js";

dotenv.config();
connectDB();

const app = express();

// Middlewares
app.use(cors({ origin: "*" }));
app.use(express.json());

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/sos", sosRoutes);

// Default route
app.get("/", (req, res) => {
  res.send("🌍 ResCueNet API is running successfully...");
});

// --- SOCKET.IO SETUP ---
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new SocketIO(server, {
  cors: { origin: "*" }
});

// Make io available inside controllers
app.set("io", io);

// When a client connects
io.on("connection", (socket) => {
  console.log("🔥 Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`✅ Server (with Socket.io) running on port ${PORT}`);
});
