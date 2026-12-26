import { fileURLToPath } from "node:url";
import express from "express";
import { db } from "./db.js";
import { events, rows, seatsPerRow } from "./events.js";
import { buy, find, Refused, taken } from "./orders.js";

const app = express();
const site = fileURLToPath(new URL("../dist", import.meta.url));
app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

app.get("/healthz", async (req, res) => {
  await db.query("SELECT 1");
  res.json({ status: "ok" });
});
app.get("/api/events", (req, res) => res.json({ events: events(), rows, seatsPerRow }));
app.get("/api/events/:id/taken", async (req, res) => res.json(await taken(req.params.id)));
app.post("/api/orders", async (req, res) => res.json(await buy(req.body)));
app.get("/api/orders/:id", async (req, res) => {
  const order = await find(req.params.id);
  if (!order) throw new Refused(404, "We can't find that order.");
  res.json(order);
});
app.use("/api", () => {
  throw new Refused(404, "There is nothing here.");
});

app.use(express.static(site, { index: false, maxAge: "1h" }));
app.get("/{*page}", (req, res) => res.sendFile("index.html", { root: site }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof Refused) return res.status(error.status).json({ error: error.message });
  if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ error: "We couldn't read that." });
  console.error(error);
  res.status(500).json({ error: "Something went wrong on our side. Please try again." });
});

const server = app.listen(process.env.PORT || 3000);
process.on("SIGTERM", () => server.close(() => process.exit(0)));
