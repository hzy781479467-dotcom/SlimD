import cors from "cors";
import express from "express";
import { randomUUID } from "node:crypto";
import { readEntries, writeEntries } from "./db.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "slimd-server" });
});

app.get("/api/entries", (_req, res) => {
  const entries = readEntries().sort((a, b) => a.date.localeCompare(b.date));
  res.json(entries);
});

app.post("/api/entries", (req, res) => {
  const { date, weightKg, note } = req.body ?? {};

  const weight = Number(weightKg);
  if (!date || Number.isNaN(weight) || weight <= 0) {
    return res
      .status(400)
      .json({ error: "A valid `date` and positive `weightKg` are required." });
  }

  const entries = readEntries();
  const entry = {
    id: randomUUID(),
    date,
    weightKg: Math.round(weight * 10) / 10,
    note: typeof note === "string" ? note.trim() : "",
    createdAt: new Date().toISOString(),
  };
  entries.push(entry);
  writeEntries(entries);

  res.status(201).json(entry);
});

app.delete("/api/entries/:id", (req, res) => {
  const entries = readEntries();
  const next = entries.filter((e) => e.id !== req.params.id);
  if (next.length === entries.length) {
    return res.status(404).json({ error: "Entry not found." });
  }
  writeEntries(next);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`SlimD server listening on http://localhost:${PORT}`);
});
