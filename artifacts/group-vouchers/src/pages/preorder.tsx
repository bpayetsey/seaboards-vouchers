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
  deadline: string;
  open: boolean;
  courses: {
    label: string;
    options: string[];
    choices: Record<string, number>;
    complete: boolean;
    limits?: Record<string, number>;
  }[];
  complete: boolean;
  noted?: string[];
}

type Counts = Record<string, Record<string, number>>;

const total = (c: Record<string, number> | undefined) =>
  Object.values(c ?? {}).reduce((a, b) => a + b, 0);

const fromView = (v: PreorderView): Counts =>
  Object.fromEntries(v.courses.map((c) => [c.label, { ...c.choices }]));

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
  const [counts, setCounts] = useState<Counts>({});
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
        setCounts(fromView(v));
        setSaved(v.complete);
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [code]);

  const allChosen =
    !!view && view.courses.every((c) => total(counts[c.label]) === view.guests);

  const change = (course: string, opt: string, delta: number) => {
    setSaved(false);
    setCounts((c) => {
      const cur = c[course] ?? {};
      const next = Math.max(0, (cur[opt] ?? 0) + delta);
      return { ...c, [course]: { ...cur, [opt]: next } };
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
      setCounts(fromView(body as PreorderView));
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
                {view.courses.length > 1 ? "Menu" : view.label} pre-order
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
                {view.courses.length > 1
                  ? "dish from each course"
                  : view.label.toLowerCase()}{" "}
                for each guest by{" "}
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

            {view.noted?.length ? (
              <p className="text-sm text-primary text-center mb-6">
                Your {view.noted.join(" and ").toLowerCase()} choices are already noted.
              </p>
            ) : null}

            <div className="space-y-8">
              {view.courses.map((course) => {
                const picked = counts[course.label] ?? {};
                const chosen = total(picked);
                return (
                  <section key={course.label}>
                    {view.courses.length > 1 && (
                      <div className="flex items-baseline justify-between gap-3 mb-3">
                        <h2 className="font-serif text-primary text-xl">
                          {course.label}
                        </h2>
                        <span
                          className="text-xs text-muted-foreground"
                          aria-live="polite"
                        >
                          {chosen} of {view.guests} chosen
                        </span>
                      </div>
                    )}
                    <div className="space-y-3">
                      {course.options.map((opt) => {
                        const n = picked[opt] ?? 0;
                        const limit = course.limits?.[opt];
                        return (
                          <div
                            key={opt}
                            className="flex items-center justify-between gap-4 rounded-xl border-2 border-border bg-background/60 p-4"
                          >
                            <div className="font-serif text-[17px] text-primary leading-snug">
                              {opt}
                              {limit !== undefined && view.open && (
                                <span className="block font-sans text-xs font-bold text-destructive mt-1">
                                  {limit === 0 ? "Sold out" : `Only ${limit} left`}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-9 w-9 rounded-full"
                                aria-label={`One fewer: ${opt}`}
                                disabled={!view.open || n <= 0}
                                onClick={() => change(course.label, opt, -1)}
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
                                disabled={
                                  !view.open ||
                                  chosen >= view.guests ||
                                  (limit !== undefined && n >= limit)
                                }
                                onClick={() => change(course.label, opt, 1)}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {view.courses.length > 1
                  ? allChosen
                    ? "Every course chosen for every guest"
                    : "Choose every course for every guest"
                  : `${total(counts[view.courses[0]?.label])} of ${view.guests} guest${view.guests === 1 ? "" : "s"} chosen`}
                {saved && allChosen ? (
                  <span className="inline-flex items-center gap-1 ml-2 text-primary font-medium">
                    <Check className="w-4 h-4" /> Saved
                  </span>
                ) : null}
              </p>
              {view.open && (
                <Button
                  type="button"
                  onClick={save}
                  disabled={saving || !allChosen || saved}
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
