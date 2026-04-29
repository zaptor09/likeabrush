import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth";
import tapxRoutes from "./routes/tapx";
import wheelRoutes from "./routes/wheel";
import clientsRoutes from "./routes/clients";
import accountRoutes from "./routes/account";
import publicRoutes from "./routes/public";
import { errorHandler } from "./middleware/errorHandler";

const app = express();
const PORT = process.env.PORT || 4000;

// --- Middlewares globaux ---
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json({ limit: "2mb" }));

// --- Routes ---
app.use("/auth", authRoutes);
app.use("/tapx", tapxRoutes);
app.use("/wheel", wheelRoutes);
app.use("/clients", clientsRoutes);
app.use("/account", accountRoutes);
app.use("/public", publicRoutes);

// Healthcheck
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// --- Gestionnaire d'erreurs ---
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 API TapX démarrée sur http://localhost:${PORT}`);
});

export default app;
