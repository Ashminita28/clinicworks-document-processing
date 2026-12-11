import express from "express";
import documentRoutes from "./routes/documentRoutes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" }); 
});
app.use("/api/documents", documentRoutes);
app.use(errorHandler);

export default app;
