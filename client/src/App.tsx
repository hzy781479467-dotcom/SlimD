import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { addEntry, deleteEntry, getEntries, type Entry } from "./api";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [date, setDate] = useState(todayISO());
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try {
      setEntries(await getEntries());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await addEntry({ date, weightKg: Number(weight), note });
      setWeight("");
      setNote("");
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function onDelete(id: string) {
    await deleteEntry(id);
    await refresh();
  }

  const stats = useMemo(() => {
    if (entries.length === 0) return null;
    const latest = entries[entries.length - 1].weightKg;
    const first = entries[0].weightKg;
    return { latest, delta: Math.round((latest - first) * 10) / 10 };
  }, [entries]);

  const chartData = entries.map((e) => ({ date: e.date, weightKg: e.weightKg }));

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <span className="logo">◐</span>
          <div>
            <h1>SlimD</h1>
            <p>Your lightweight weight diary</p>
          </div>
        </div>
        {stats && (
          <div className="stats">
            <div className="stat">
              <span className="stat-label">Latest</span>
              <span className="stat-value">{stats.latest} kg</span>
            </div>
            <div className="stat">
              <span className="stat-label">Since start</span>
              <span
                className={`stat-value ${stats.delta <= 0 ? "good" : "up"}`}
              >
                {stats.delta > 0 ? "+" : ""}
                {stats.delta} kg
              </span>
            </div>
          </div>
        )}
      </header>

      <main className="grid">
        <section className="card form-card">
          <h2>Log a measurement</h2>
          <form onSubmit={onSubmit}>
            <label>
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
            <label>
              Weight (kg)
              <input
                type="number"
                step="0.1"
                min="1"
                placeholder="e.g. 72.5"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                required
              />
            </label>
            <label>
              Note (optional)
              <input
                type="text"
                placeholder="after morning run…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <button type="submit">Add entry</button>
            {error && <p className="error">{error}</p>}
          </form>
        </section>

        <section className="card chart-card">
          <h2>Trend</h2>
          {chartData.length === 0 ? (
            <p className="empty">No data yet — add your first measurement.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData} margin={{ left: -12, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef0f4" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="weightKg"
                  stroke="#4f8cff"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </section>

        <section className="card list-card">
          <h2>History</h2>
          {loading ? (
            <p className="empty">Loading…</p>
          ) : entries.length === 0 ? (
            <p className="empty">Nothing logged yet.</p>
          ) : (
            <ul className="entries">
              {[...entries].reverse().map((e) => (
                <li key={e.id}>
                  <div>
                    <strong>{e.weightKg} kg</strong>
                    <span className="date">{e.date}</span>
                    {e.note && <span className="note">{e.note}</span>}
                  </div>
                  <button
                    className="delete"
                    onClick={() => onDelete(e.id)}
                    aria-label="Delete entry"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
