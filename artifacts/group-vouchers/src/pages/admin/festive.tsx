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
  choices: Record<string, number>;
  complete: boolean;
}
interface EventPreorders {
  product_id: string;
  event_name: string;
  event_date: string;
  start_time: string | null;
  label: string;
  deadline: string;
  options: string[];
  capacity: number | null;
  guests: number;
  totals: Record<string, number>;
  missing_guests: number;
  bookings: Row[];
}

const money = (minor: number, cur: string) =>
  `${cur.toLowerCase() === "eur" ? "€" : "SCR "}${(minor / 100).toLocaleString("en-US")}`;

function csv(ev: EventPreorders): string {
  const head = ["Order", "Name", "Email", "Phone", "Voucher", "Guests", "Paid", ...ev.options];
  const lines = ev.bookings.map((b) =>
    [
      b.order_number ?? "",
      b.buyer_name,
      b.buyer_email,
      b.buyer_phone ?? "",
      b.voucher_code ?? "",
      String(b.guests),
      money(b.total_minor, b.currency),
      ...ev.options.map((o) => String(b.choices[o] ?? 0)),
    ]
      .map((v) => `"${v.replace(/"/g, '""')}"`)
      .join(","),
  );
  return [head.map((h) => `"${h}"`).join(","), ...lines].join("\n");
}

/** Staff view of festive event bookings and their main-course pre-orders. */
export default function AdminFestive() {
  const [events, setEvents] = useState<EventPreorders[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/event-preorders", { credentials: "include" })
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error ?? "Could not load pre-orders.");
        return body.events as EventPreorders[];
      })
      .then(setEvents)
      .catch((e: Error) => setError(e.message));
  }, []);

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
      subtitle="Bookings for festive dinners and each guest's main course."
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
            <CardContent className="p-5">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-accent mb-3">
                Kitchen totals · {ev.label}
              </div>
              <ul className="space-y-1.5">
                {ev.options.map((o) => (
                  <li key={o} className="flex justify-between gap-4 text-sm">
                    <span>{o}</span>
                    <span className="font-bold tabular-nums">{ev.totals[o] ?? 0}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-4 text-sm text-muted-foreground border-t pt-1.5">
                  <span>Not chosen yet</span>
                  <span className="font-bold tabular-nums">{ev.missing_guests}</span>
                </li>
              </ul>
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
                  {Object.keys(b.choices).length > 0 && (
                    <ul className="text-sm">
                      {Object.entries(b.choices).map(([o, n]) => (
                        <li key={o}>
                          {n} × {o}
                        </li>
                      ))}
                    </ul>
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
