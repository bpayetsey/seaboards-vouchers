import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Loader2, Minus, Plus, Check } from "lucide-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface PreorderView {
  code: string;
  event_name: string;
  event_date: string;
  start_time: string | null;
  buyer_name: string;
  guests: number;
  label: string;
  options: string[];
  deadline: string;
  open: boolean;
  choices: Record<string, number>;
  complete: boolean;
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", {
    timeZone: "Indian/Mahe",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const time = d.toLocaleTimeString("en-GB", {
    timeZone: "Indian/Mahe",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${day}, ${time}`;
}

function formatEventDate(date: string, time: string | null): string {
  const day = new Date(`${date}T12:00:00+04:00`).toLocaleDateString("en-GB", {
    timeZone: "Indian/Mahe",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return time ? `${day} · ${time}` : day;
}

/** Public page where an event booking chooses its pre-order (one per guest). */
export default function Preorder() {
  const { code = "" } = useParams<{ code: string }>();
  const { toast } = useToast();
  const [view, setView] = useState<PreorderView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/event-preorder/${encodeURIComponent(code)}`)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error ?? "Booking not found.");
        return body as PreorderView;
      })
      .then((v) => {
        if (cancelled) return;
        setView(v);
        setCounts(v.choices);
        setSaved(v.complete);
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [code]);

  const chosen = Object.values(counts).reduce((a, b) => a + b, 0);

  const change = (opt: string, delta: number) => {
    setSaved(false);
    setCounts((c) => {
      const next = Math.max(0, (c[opt] ?? 0) + delta);
      return { ...c, [opt]: next };
    });
  };

  const save = async () => {
    if (!view) return;
    setSaving(true);
    try {
      const r = await fetch(`/api/event-preorder/${encodeURIComponent(code)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choices: counts }),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error ?? "Could not save your choices.");
      setView(body as PreorderView);
      setSaved(true);
      toast({ title: "Thank you — your choices are saved." });
    } catch (e) {
      toast({
        title: "Could not save",
        description: (e as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-6 py-12">
        {!view && !error && (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}
        {error && (
          <div className="rounded-xl border-2 border-border p-8 text-center">
            <h1 className="font-serif text-primary text-2xl mb-2">
              Booking not found
            </h1>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        )}
        {view && (
          <>
            <header className="text-center mb-8">
              <div className="font-sans text-xs font-bold uppercase tracking-[0.32em] text-accent">
                {view.label} pre-order
              </div>
              <h1 className="font-serif text-primary text-3xl md:text-4xl mt-2">
                {view.event_name}
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                {formatEventDate(view.event_date, view.start_time)} ·{" "}
                {view.guests} guest{view.guests === 1 ? "" : "s"} · Voucher{" "}
                {view.code}
              </p>
            </header>

            {view.open ? (
              <p className="text-sm text-muted-foreground text-center mb-6">
                Hello {view.buyer_name}, please choose one{" "}
                {view.label.toLowerCase()} for each guest by{" "}
                <strong className="text-primary">{formatWhen(view.deadline)}</strong>.
                You can change your choices until then.
              </p>
            ) : (
              <p className="rounded-lg border border-accent/40 bg-accent/5 p-4 text-sm text-muted-foreground text-center mb-6">
                Pre-orders closed on {formatWhen(view.deadline)}. To make a
                change, please contact us on +248 4413100 or
                info@theseaboards.com.
              </p>
            )}

            <div className="space-y-3">
              {view.options.map((opt) => {
                const n = counts[opt] ?? 0;
                return (
                  <div
                    key={opt}
                    className="flex items-center justify-between gap-4 rounded-xl border-2 border-border bg-background/60 p-4"
                  >
                    <div className="font-serif text-[17px] text-primary leading-snug">
                      {opt}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 rounded-full"
                        aria-label={`One fewer: ${opt}`}
                        disabled={!view.open || n <= 0}
                        onClick={() => change(opt, -1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span
                        className="w-8 text-center text-xl font-extrabold text-primary tabular-nums"
                        aria-live="polite"
                      >
                        {n}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 rounded-full"
                        aria-label={`One more: ${opt}`}
                        disabled={!view.open || chosen >= view.guests}
                        onClick={() => change(opt, 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {chosen} of {view.guests} guest{view.guests === 1 ? "" : "s"}{" "}
                chosen
                {saved && chosen === view.guests ? (
                  <span className="inline-flex items-center gap-1 ml-2 text-primary font-medium">
                    <Check className="w-4 h-4" /> Saved
                  </span>
                ) : null}
              </p>
              {view.open && (
                <Button
                  type="button"
                  onClick={save}
                  disabled={saving || chosen !== view.guests || saved}
                >
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save my choices
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
