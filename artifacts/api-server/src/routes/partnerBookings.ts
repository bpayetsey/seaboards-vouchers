/**
 * /api/partner/day-pass — day passes sold in the Ezzy app.
 *
 * Ezzy takes the payment, then asks us to hold the place on the day-pass
 * calendar and issue the voucher, exactly as a cash sale at the desk does. The
 * calendar stays ours: capacity, Tuesdays and blocked dates are decided here
 * and Ezzy reads them from the public availability endpoint.
 *
 * Every route needs the bearer token EZZY_PARTNER_TOKEN.
 */
import crypto from "node:crypto";
import { Router, type IRouter, type Request } from "express";
import { cancelChannelBooking, createCashBooking } from "../lib/cashBooking";
import { getEffectiveDayPasses, isDatableDayPass } from "../lib/storeCatalog";
import { DAY_PASS_DAILY_CAPACITY } from "../lib/dayPass";

const router: IRouter = Router();
const CHANNEL = "ezzy";

function authorized(req: Request): boolean | "unconfigured" {
  const token = process.env.EZZY_PARTNER_TOKEN;
  if (!token) return "unconfigured";
  const header = req.get("authorization") ?? "";
  const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
  const expected = Buffer.from(token);
  const got = Buffer.from(provided);
  return got.length === expected.length && crypto.timingSafeEqual(got, expected);
}

function guard(req: Request, res: { status: (n: number) => { json: (b: unknown) => unknown } }): boolean {
  const auth = authorized(req);
  if (auth === "unconfigured") {
    res.status(503).json({ error: "The Ezzy link is not enabled (EZZY_PARTNER_TOKEN is not set)." });
    return false;
  }
  if (!auth) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

const optInt = (v: unknown): number | undefined => (v === undefined || v === null || v === "" ? undefined : Number(v));
const text = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** The day passes on sale, with today's prices, so Ezzy can show what it is linking to. */
router.get("/partner/day-pass/products", async (req, res) => {
  if (!guard(req, res)) return;
  const passes = await getEffectiveDayPasses();
  return res.json({
    daily_capacity: DAY_PASS_DAILY_CAPACITY,
    products: passes.map((p) => ({
      id: p.id,
      name: p.name,
      pricing: p.pricing,
      rate: p.rate,
      child_rate: p.childRate,
      included_adults: p.includedAdults ?? null,
      max_guests: p.maxGuests,
      max_children: p.maxChildren ?? null,
      hours: p.hours,
      dated: isDatableDayPass(p.id),
    })),
  });
});

/** Hold the place and issue the voucher for a pass already paid in Ezzy. Safe to retry with the same reference. */
router.post("/partner/day-pass/bookings", async (req, res) => {
  if (!guard(req, res)) return;
  const b = (req.body ?? {}) as Record<string, unknown>;
  const reference = text(b.reference, 60);
  if (!reference) return res.status(400).json({ error: "reference is required", code: "invalid_reference" });
  const visitDate = typeof b.visit_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.visit_date) ? b.visit_date : null;
  try {
    const result = await createCashBooking({
      product_id: text(b.product_id, 60),
      adults: optInt(b.adults) ?? null,
      children: optInt(b.children) ?? 0,
      visit_date: visitDate,
      name: text(b.name, 120),
      email: text(b.email, 200) || null,
      phone: text(b.phone, 30) || null,
      total_minor: optInt(b.total_minor) ?? null,
      channel: CHANNEL,
      reference,
      notify: false,
    });
    if ("error" in result) {
      return res
        .status(result.error === "full" ? 409 : 400)
        .json({ error: `Could not book: ${result.error}`, code: result.error, remaining: result.remaining ?? null });
    }
    return res.json(result);
  } catch (err) {
    req.log.error({ err }, "Partner day-pass booking failed");
    return res.status(500).json({ error: "Could not record the booking.", code: "server_error" });
  }
});

/** Ezzy refunded the guest: free the place and void the voucher. Safe to call twice. */
router.post("/partner/day-pass/bookings/cancel", async (req, res) => {
  if (!guard(req, res)) return;
  const reference = text(((req.body ?? {}) as Record<string, unknown>).reference, 60);
  if (!reference) return res.status(400).json({ error: "reference is required", code: "invalid_reference" });
  try {
    const result = await cancelChannelBooking(CHANNEL, reference);
    if ("error" in result) return res.status(404).json({ error: "No booking with that reference.", code: result.error });
    return res.json(result);
  } catch (err) {
    req.log.error({ err }, "Partner day-pass cancel failed");
    return res.status(500).json({ error: "Could not cancel the booking.", code: "server_error" });
  }
});

export default router;
