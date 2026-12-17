import { useEffect, useState } from "react";
import { useGetAdminOfferReport } from "@workspace/api-client-react";
import { AdminShell } from "./AdminShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/format";
import { BadgePercent, Banknote, Gift, Hourglass, Ticket, TrendingDown } from "lucide-react";

const scr = (n: number) => formatMoney(n, "SCR");

function when(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Indian/Mahe",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function timeLeft(endIso: string, now: number): string {
  const ms = new Date(endIso).getTime() - now;
  if (ms <= 0) return "Ended";
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m`;
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <Card className="border-border/70">
      <CardContent className="space-y-3 p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </span>
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            {label}
          </p>
        </div>
        <p className="font-serif text-2xl text-primary">{value}</p>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

export default function AdminOfferReport() {
  const { data, isLoading, isError } = useGetAdminOfferReport({
    query: { refetchInterval: 60_000 } as never,
  });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  return (
    <AdminShell
      title="Offer Report"
      subtitle="One-Bedroom Half Board at the sale price. The first 100 vouchers also include a food & beverage credit. Updates by itself every minute."
    >
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : isError || !data ? (
        <p className="text-sm text-destructive">Could not load the offer report.</p>
      ) : (
        <div className="space-y-8">
          <Card className="border-border/70">
            <CardContent className="space-y-3 p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-serif text-3xl text-primary">
                  {data.sold} <span className="text-lg text-muted-foreground">of {data.limit} credit places taken</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {data.remaining} left · sale ends in {timeLeft(data.offer_ends, now)}
                </p>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.min(100, (data.sold / data.limit) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Sale price {scr(data.sale_price)} per night (regular {scr(data.regular_price)}). Credit of{" "}
                {scr(data.credit_per_voucher)} per voucher, used on one day of the stay.
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat icon={Ticket} label="Vouchers sold" value={data.vouchers.length} hint={`${data.nights_sold} night${data.nights_sold === 1 ? "" : "s"} in total`} />
            <Stat icon={Banknote} label="Money in" value={scr(data.revenue_minor / 100)} hint="Total paid for these vouchers" />
            <Stat icon={Gift} label="Credit committed" value={scr(data.credit_committed)} hint="Owed as food & beverage credit" />
            <Stat icon={TrendingDown} label="Discount given" value={scr(data.discount_given)} hint="Against the regular price" />
            <Stat icon={BadgePercent} label="Places left" value={data.remaining} hint="Of the first 100" />
            <Stat icon={Hourglass} label="Time left" value={timeLeft(data.offer_ends, now)} hint="Until the end of 24 December" />
          </div>

          <section className="space-y-3">
            <h2 className="font-serif text-xl text-primary">Buyers</h2>
            {data.vouchers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No vouchers sold yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[820px] text-sm">
                  <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="p-3">Bought</th>
                      <th className="p-3">Buyer</th>
                      <th className="p-3">Order</th>
                      <th className="p-3">Voucher code</th>
                      <th className="p-3 text-right">Paid</th>
                      <th className="p-3">Credit</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.vouchers.map((v) => (
                      <tr key={v.code} className="border-t border-border">
                        <td className="p-3 whitespace-nowrap">{when(v.bought_at)}</td>
                        <td className="p-3">
                          <div className="font-medium text-foreground">{v.buyer_name}</div>
                          <div className="text-xs text-muted-foreground">{v.buyer_email}{v.buyer_phone ? ` · ${v.buyer_phone}` : ""}</div>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {v.order_number}
                          {v.payment_method === "cash" ? <Badge variant="outline" className="ml-2">Cash</Badge> : null}
                        </td>
                        <td className="p-3 font-mono text-xs whitespace-nowrap">{v.code}</td>
                        <td className="p-3 text-right whitespace-nowrap">{scr(v.total_minor / 100)}</td>
                        <td className="p-3 whitespace-nowrap">
                          {v.has_credit ? (
                            <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
                              {scr(data.credit_per_voucher)} · #{v.place}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">No</span>
                          )}
                        </td>
                        <td className="p-3 capitalize">{v.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {data.in_progress.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl text-primary">Still being paid</h2>
              <p className="text-xs text-muted-foreground">
                Instalment plans not finished yet. The voucher, and its place in the first 100, is only issued after the last instalment clears.
              </p>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="p-3">Started</th>
                      <th className="p-3">Buyer</th>
                      <th className="p-3">Order</th>
                      <th className="p-3 text-right">Total</th>
                      <th className="p-3">Instalments paid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.in_progress.map((o) => (
                      <tr key={o.order_number} className="border-t border-border">
                        <td className="p-3 whitespace-nowrap">{when(o.started_at)}</td>
                        <td className="p-3">
                          <div className="font-medium text-foreground">{o.buyer_name}</div>
                          <div className="text-xs text-muted-foreground">{o.buyer_email}</div>
                        </td>
                        <td className="p-3 whitespace-nowrap">{o.order_number}</td>
                        <td className="p-3 text-right whitespace-nowrap">{scr(o.total_minor / 100)}</td>
                        <td className="p-3">{o.paid_instalments} of {o.instalments}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </AdminShell>
  );
}
