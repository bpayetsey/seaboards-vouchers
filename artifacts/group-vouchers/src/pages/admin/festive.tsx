import { useEffect, useState } from "react";
import { AdminShell } from "./AdminShell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface Row {
  order_number: string | null;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string | null;
  voucher_code: string | null;
  guests: number;
  currency: string;
  total_minor: number;
  choices: Record<string, number>[];
  complete: boolean;
}
interface EventPreorders {
  product_id: string;
  event_name: string;
  event_date: string;
  start_time: string | null;
  label: string;
  deadline: string;
  capacity: number | null;
  guests: number;
  courses: {
    label: string;
    per_guest?: number;
    options: string[];
    totals: Record<string, number>;
  }[];
  missing_guests: number;
  bookings: Row[];
}

const money = (minor: number, cur: string) =>
  `${cur.toLowerCase() === "eur" ? "€" : "SCR "}${(minor / 100).toLocaleString("en-US")}`;

function csv(ev: EventPreorders): string {
  const multi = ev.courses.length > 1;
  const cols = ev.courses.flatMap((c, i) =>
    c.options.map((o) => ({ i, o, head: multi ? `${c.label}: ${o}` : o })),
  );
  const head = ["Order", "Name", "Email", "Phone", "Voucher", "Guests", "Paid", ...cols.map((c) => c.head)];
  const lines = ev.bookings.map((b) =>
    [
      b.order_number ?? "",
      b.buyer_name,
      b.buyer_email,
      b.buyer_phone ?? "",
      b.voucher_code ?? "",
      String(b.guests),
      money(b.total_minor, b.currency),
      ...cols.map(({ i, o }) => String(b.choices[i]?.[o] ?? 0)),
    ]
      .map((v) => `"${v.replace(/"/g, '""')}"`)
      .join(","),
  );
  return [head.map((h) => `"${h}"`).join(","), ...lines].join("\n");
}

/** Inline form for staff to enter the dishes a guest gave by phone or in person. */
function ChoiceEditor({ ev, b, onSaved }: { ev: EventPreorders; b: Row; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const start = () => {
    setCounts(
      ev.courses.map((c, i) =>
        Object.fromEntries(
          Object.entries(b.choices[i] ?? {}).filter(([o]) => c.options.includes(o)),
        ),
      ),
    );
    setMessage(null);
    setOpen(true);
  };

  const save = async () => {
    setSaving(true);
    setMessage(null);
    const choices = Object.fromEntries(ev.courses.map((c, i) => [c.label, counts[i] ?? {}]));
    try {
      const r = await fetch(`/api/admin/event-preorders/${b.voucher_code}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choices }),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error ?? "Could not save the choices.");
      setOpen(false);
      onSaved();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (!b.voucher_code) return null;
  if (!open) {
    return (
      <button type="button" onClick={start} className="text-sm font-semibold text-primary underline">
        {b.complete ? "Change dishes" : "Enter dishes"}
      </button>
    );
  }
  return (
    <div className="space-y-3 border-t pt-3">
      {ev.courses.map((c, i) => (
        <div key={c.label} className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
            {c.label} · {Object.values(counts[i] ?? {}).reduce((a, n) => a + n, 0)} of {b.guests * (c.per_guest ?? 1)}
          </div>
          {c.options.map((o) => (
            <label key={o} className="flex items-center justify-between gap-4 text-sm">
              <span>{o}</span>
              <input
                type="number"
                min={0}
                max={b.guests}
                value={counts[i]?.[o] ?? 0}
                onChange={(e) =>
                  setCounts((prev) =>
                    prev.map((p, j) => (j === i ? { ...p, [o]: Number(e.target.value) } : p)),
                  )
                }
                className="w-16 rounded-md border px-2 py-1 text-right"
              />
            </label>
          ))}
        </div>
      ))}
      {message && <p className="text-sm text-destructive">{message}</p>}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save dishes"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm underline">
          Cancel
        </button>
      </div>
    </div>
  );
}

/** Staff view of festive event bookings and their main-course pre-orders. */
export default function AdminFestive() {
  const [events, setEvents] = useState<EventPreorders[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    fetch("/api/admin/event-preorders", { credentials: "include" })
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error ?? "Could not load pre-orders.");
        return body.events as EventPreorders[];
      })
      .then(setEvents)
      .catch((e: Error) => setError(e.message));
  };
  useEffect(load, []);

  const download = (ev: EventPreorders) => {
    const blob = new Blob([csv(ev)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.product_id}-preorders.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell
      title="Festive Pre-orders"
      subtitle="Bookings for festive dinners and each guest's pre-ordered dishes."
    >
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!events && !error && <Skeleton className="h-40 w-full" />}
      {events?.map((ev) => (
        <div key={ev.product_id} className="space-y-4 mb-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-primary text-2xl">{ev.event_name}</h2>
              <p className="text-sm text-muted-foreground">
                {ev.event_date}
                {ev.start_time ? ` · ${ev.start_time}` : ""} · {ev.guests}
                {ev.capacity ? ` of ${ev.capacity}` : ""} seats booked ·{" "}
                {ev.label} pre-orders close{" "}
                {new Date(ev.deadline).toLocaleString("en-GB", {
                  timeZone: "Indian/Mahe",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => download(ev)}
              className="rounded-full border border-accent px-4 py-1.5 text-sm font-semibold text-primary hover:bg-accent/10"
            >
              Download CSV
            </button>
          </div>

          <Card>
            <CardContent className="p-5 space-y-5">
              {ev.courses.map((c) => (
                <div key={c.label}>
                  <div className="text-xs font-bold uppercase tracking-[0.18em] text-accent mb-3">
                    Kitchen totals · {c.label}
                  </div>
                  <ul className="space-y-1.5">
                    {c.options.map((o) => (
                      <li key={o} className="flex justify-between gap-4 text-sm">
                        <span>{o}</span>
                        <span className="font-bold tabular-nums">{c.totals[o] ?? 0}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="flex justify-between gap-4 text-sm text-muted-foreground border-t pt-1.5">
                <span>Guests not fully chosen yet</span>
                <span className="font-bold tabular-nums">{ev.missing_guests}</span>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {ev.bookings.length === 0 && (
              <p className="text-sm text-muted-foreground">No bookings yet.</p>
            )}
            {ev.bookings.map((b) => (
              <Card key={b.voucher_code ?? b.order_number ?? b.buyer_email}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-medium">
                      {b.buyer_name} · {b.guests} guest{b.guests === 1 ? "" : "s"}
                    </div>
                    <Badge variant={b.complete ? "default" : "outline"}>
                      {b.complete ? "Pre-order done" : "Pre-order missing"}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {b.buyer_email}
                    {b.buyer_phone ? ` · ${b.buyer_phone}` : ""} · {b.voucher_code} ·{" "}
                    {money(b.total_minor, b.currency)}
                  </div>
                  {b.choices.some((c) => Object.keys(c).length > 0) && (
                    <ul className="text-sm">
                      {b.choices.flatMap((c, i) =>
                        Object.entries(c).map(([o, n]) => (
                          <li key={`${i}-${o}`}>
                            {ev.courses.length > 1 && (
                              <span className="text-muted-foreground">
                                {ev.courses[i]?.label}:{" "}
                              </span>
                            )}
                            {n} × {o}
                          </li>
                        )),
                      )}
                    </ul>
                  )}
                  <ChoiceEditor ev={ev} b={b} onSaved={load} />
                  {b.voucher_code && (
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard.writeText(
                          `${window.location.origin}/preorder/${b.voucher_code}`,
                        )
                      }
                      className="ml-4 text-sm underline"
                    >
                      Copy order link
                    </button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </AdminShell>
  );
}
