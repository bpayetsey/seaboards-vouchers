import { useEffect, useRef, useState } from "react";
import { AdminShell } from "./AdminShell";

const EVENT_ID = "new-years-eve-dinner-2026";
const KEY = `dinner-timer:${EVENT_ID}`;
const MIN = 60_000;

// Minutes after the previous course was served. Seated 19:30 → dessert 22:15.
const STEPS = [
  { name: "Welcome drink", gap: 0 },
  { name: "Amuse-bouche", gap: 15 },
  { name: "Starter", gap: 20 },
  { name: "Soup", gap: 25 },
  { name: "Sushi", gap: 25 },
  { name: "Palate cleanser", gap: 20 },
  { name: "Main course", gap: 20 },
  { name: "Dessert", gap: 40 },
];

interface Booking {
  order_number: string | null;
  buyer_name: string;
  guests: number;
  choices: Record<string, number>[];
}
interface Ev {
  product_id: string;
  courses: { label: string }[];
  bookings: Booking[];
}
interface Saved {
  gaps: number[];
  /** Per booking: table number and the time each course was served. */
  tables: Record<string, { table: string; served: number[] }>;
}

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "");
    if (s?.tables && s.gaps?.length === STEPS.length) return s;
  } catch {
    /* nothing saved yet */
  }
  return { gaps: STEPS.map((s) => s.gap), tables: {} };
}

const clock = (t: number) =>
  new Date(t).toLocaleTimeString("en-GB", {
    timeZone: "Indian/Mahe",
    hour: "2-digit",
    minute: "2-digit",
  });

function span(ms: number) {
  const s = Math.floor(Math.abs(ms) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Staff course timer for the New Year's Eve dinner, one card per booking. */
export default function AdminDinnerTimer() {
  const [ev, setEv] = useState<Ev | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved>(load);
  const [now, setNow] = useState(Date.now());
  const audio = useRef<AudioContext | null>(null);
  const rung = useRef(new Set<string>());

  useEffect(() => {
    const fetchIt = () =>
      fetch("/api/admin/event-preorders", { credentials: "include" })
        .then(async (r) => {
          if (!r.ok) throw new Error("Could not load bookings.");
          const body = await r.json();
          setEv(body.events.find((e: Ev) => e.product_id === EVENT_ID) ?? null);
          setError(null);
        })
        .catch((e: Error) => setError(e.message));
    fetchIt();
    const a = setInterval(fetchIt, MIN);
    const b = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, []);

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(saved)), [saved]);

  const rows = (ev?.bookings ?? []).map((b) => {
    const id = b.order_number ?? b.buyer_name;
    const t = saved.tables[id] ?? { table: "", served: [] };
    const step = t.served.length;
    const due =
      step > 0 && step < STEPS.length ? t.served[step - 1] + saved.gaps[step] * MIN : null;
    const last = step ? t.served[step - 1] : now;
    const rest = saved.gaps.slice(Math.max(step, 1)).reduce((a, g) => a + g, 0) * MIN;
    const dessertAt = step === STEPS.length ? last : Math.max(last + rest, now);
    return { b, id, t, step, due, dessertAt };
  });

  // One short beep when a course falls due.
  useEffect(() => {
    for (const r of rows) {
      const key = `${r.id}:${r.step}`;
      if (r.due === null || r.due > now || rung.current.has(key) || !audio.current) continue;
      rung.current.add(key);
      const o = audio.current.createOscillator();
      o.frequency.value = 880;
      o.connect(audio.current.destination);
      o.start();
      o.stop(audio.current.currentTime + 0.6);
    }
  });

  const update = (id: string, fn: (t: Saved["tables"][string]) => Saved["tables"][string]) =>
    setSaved((s) => ({
      ...s,
      tables: { ...s.tables, [id]: fn(s.tables[id] ?? { table: "", served: [] }) },
    }));

  const serve = (id: string) => {
    audio.current ??= new AudioContext();
    void (navigator as any).wakeLock?.request("screen").catch(() => {});
    update(id, (t) => ({ ...t, served: [...t.served, Date.now()] }));
  };

  const lines = (b: Booking, name: string) => {
    const i = ev!.courses.findIndex((c) => c.label === name);
    const list = Object.entries(b.choices[i] ?? {}).map(
      ([dish, n]) => `${n} × ${dish.split(/,| with | in a /)[0]}`,
    );
    const chosen = Object.values(b.choices[i] ?? {}).reduce((a, n) => a + n, 0);
    if (!chosen) return ["Not chosen: ask the table"];
    if (chosen < b.guests) list.push(`${b.guests - chosen} still to ask`);
    return list;
  };

  // New Year in Seychelles.
  const toMidnight = new Date("2027-01-01T00:00:00+04:00").getTime() - now;
  const next = rows
    .filter((r) => r.due !== null)
    .sort((a, b) => a.due! - b.due!)
    .slice(0, 4);
  const who = (r: (typeof rows)[number]) =>
    r.t.table ? `Table ${r.t.table}` : r.b.buyer_name.trim();

  return (
    <AdminShell title="Dinner Timer" subtitle="New Year's Eve. Tap when each course goes out.">
      {error && <p className="text-sm text-destructive mb-3">{error}</p>}

      <div className="rounded-xl border-2 border-accent p-4 mb-4">
        <div className="flex justify-between gap-4 font-serif text-2xl text-primary">
          <span>{clock(now)}</span>
          <span>
            {toMidnight > 0
              ? `Midnight in ${Math.floor(toMidnight / 3600_000)}h ${Math.floor((toMidnight / MIN) % 60)}m`
              : "Happy New Year!"}
          </span>
        </div>
        {next.length > 0 && (
          <ul className="mt-2 text-sm">
            {next.map((r) => (
              <li key={r.id} className={r.due! <= now ? "font-bold text-destructive" : ""}>
                {clock(r.due!)} · {who(r)} · {STEPS[r.step].name}
                {r.due! <= now ? " · SERVE NOW" : ""}
              </li>
            ))}
          </ul>
        )}
      </div>

      <details className="mb-4 text-sm">
        <summary className="cursor-pointer underline">Change the minutes between courses</summary>
        <div className="mt-2 grid gap-2 max-w-xs">
          {STEPS.slice(1).map((s, i) => (
            <label key={s.name} className="flex justify-between gap-3">
              <span>{s.name}</span>
              <input
                type="number"
                min={0}
                value={saved.gaps[i + 1]}
                onChange={(e) =>
                  setSaved((v) => ({
                    ...v,
                    gaps: v.gaps.map((g, j) => (j === i + 1 ? Number(e.target.value) : g)),
                  }))
                }
                className="w-20 rounded-md border px-2 py-1 text-right"
              />
            </label>
          ))}
        </div>
      </details>

      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((r) => {
          const late = r.due !== null && r.due <= now;
          const soon = r.due !== null && !late && r.due - now <= 3 * MIN;
          const done = r.step === STEPS.length;
          return (
            <div
              key={r.id}
              className={`rounded-xl border-2 p-4 bg-card ${
                late ? "border-destructive bg-destructive/10" : soon ? "border-primary" : "border-border"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-medium">
                  {r.b.buyer_name} · {r.b.guests} guest{r.b.guests === 1 ? "" : "s"}
                </div>
                <label className="text-sm whitespace-nowrap">
                  Table{" "}
                  <input
                    value={r.t.table}
                    onChange={(e) => update(r.id, (t) => ({ ...t, table: e.target.value }))}
                    className="w-12 rounded-md border px-2 py-1 text-center"
                  />
                </label>
              </div>

              {done ? (
                <p className="mt-3 font-serif text-xl text-primary">Dessert served</p>
              ) : (
                <>
                  <div className="mt-3 text-sm text-muted-foreground">
                    {r.step === 0 ? "Waiting to be seated" : `Next: ${STEPS[r.step].name}`}
                  </div>
                  {r.due !== null && (
                    <div
                      className={`text-4xl font-extrabold tabular-nums ${late ? "text-destructive" : "text-primary"}`}
                    >
                      {late ? "+" : ""}
                      {span(r.due - now)}
                      <span className="ml-2 text-sm font-normal">
                        {late ? "over" : `due ${clock(r.due)}`}
                      </span>
                    </div>
                  )}
                  <div className="mt-2 rounded-md bg-accent/10 px-3 py-2 text-sm">
                    <div>
                      {r.step === 0 ? "First pause" : "This pause"}:{" "}
                      <strong>{saved.gaps[Math.max(r.step, 1)]} min</strong>,{" "}
                      {STEPS[Math.max(r.step, 1) - 1].name} → {STEPS[Math.max(r.step, 1)].name}
                    </div>
                    {Math.max(r.step, 1) + 1 < STEPS.length ? (
                      <div>
                        Next pause: <strong>{saved.gaps[Math.max(r.step, 1) + 1]} min</strong>,{" "}
                        {STEPS[Math.max(r.step, 1)].name} → {STEPS[Math.max(r.step, 1) + 1].name}
                      </div>
                    ) : (
                      <div>No more pauses after this one.</div>
                    )}
                  </div>
                  {[Math.max(r.step, 1), Math.max(r.step, 1) + 1]
                    .filter((i) => i < STEPS.length)
                    .map((i, n) => (
                      <div key={i} className={n === 0 ? "mt-3" : "mt-2 text-muted-foreground"}>
                        <div className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
                          {n === 0 ? "Going out next" : "After that"} · {STEPS[i].name}
                        </div>
                        <div className={n === 0 ? "text-lg font-semibold" : "text-sm"}>
                          {lines(r.b, STEPS[i].name).map((l) => (
                            <div key={l}>{l}</div>
                          ))}
                        </div>
                      </div>
                    ))}
                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer underline">Their whole order</summary>
                    {[...STEPS.slice(1).map((s) => s.name), "Drink"].map((name) => (
                      <div key={name} className="mt-1">
                        <span className="text-muted-foreground">{name}: </span>
                        {lines(r.b, name).join(", ")}
                      </div>
                    ))}
                  </details>
                  <button
                    type="button"
                    onClick={() => serve(r.id)}
                    className="mt-3 w-full rounded-full bg-primary py-2.5 font-semibold text-primary-foreground"
                  >
                    {r.step === 0 ? "Seated: welcome drink served" : `${STEPS[r.step].name} served`}
                  </button>
                </>
              )}

              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>
                  {r.step > 0 ? `Seated ${clock(r.t.served[0])} · dessert ~${clock(r.dessertAt)}` : ""}
                </span>
                {r.step > 0 && (
                  <button
                    type="button"
                    className="underline"
                    onClick={() => update(r.id, (t) => ({ ...t, served: t.served.slice(0, -1) }))}
                  >
                    Undo
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}
