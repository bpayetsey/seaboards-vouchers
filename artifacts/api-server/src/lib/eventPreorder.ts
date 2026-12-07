/**
 * Pre-orders for ticketed events (e.g. the Christmas Eve dinner main course).
 *
 * Guests choose one option per seat after booking, through a public page keyed
 * by their voucher code (the code is already an unguessable capability token,
 * used the same way for the voucher PDF link). Choices are stored on the order
 * as { option: count } and can be changed until the event's deadline. One
 * reminder email goes to bookings still missing choices in the 72 hours before
 * the deadline, and staff see per-booking choices and kitchen totals in admin.
 */
import { and, eq, isNull } from "drizzle-orm";
import { db, storeOrders, storeVouchers, dayPassBookings } from "@workspace/db";
import { RESORT } from "@workspace/voucher-content";
import { DAY_PASSES, getDayPass } from "./storeCatalog";
import { sendEmail } from "./sendgridClient";
import { logger } from "./logger";

export interface PreorderView {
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

export type PreorderError = "not_found" | "closed" | "invalid";

function publicBaseUrl(): string | null {
  const explicit = process.env.STORE_BASE_URL?.replace(/\/+$/, "");
  if (explicit) return explicit;
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0]?.trim();
  return domain ? `https://${domain}` : null;
}

/** Public link where a booking's guests choose their pre-order. */
export function preorderUrl(code: string): string | null {
  const base = publicBaseUrl();
  return base ? `${base}/preorder/${encodeURIComponent(code)}` : null;
}

/** "Monday 21 December, 18:30" in resort time. */
export function formatDeadline(iso: string): string {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Indian/Mahe",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Indian/Mahe",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return `${day}, ${time}`;
}

function cleanChoices(
  raw: unknown,
  options: string[],
): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const opt of options) {
    const n = Number((raw as Record<string, unknown>)[opt] ?? 0);
    if (Number.isInteger(n) && n > 0) out[opt] = n;
  }
  return out;
}

const sum = (c: Record<string, number>) =>
  Object.values(c).reduce((a, b) => a + b, 0);

async function loadByCode(code: string) {
  const [voucher] = await db
    .select()
    .from(storeVouchers)
    .where(eq(storeVouchers.code, code));
  if (!voucher?.orderId || voucher.status !== "active") return null;
  const [order] = await db
    .select()
    .from(storeOrders)
    .where(eq(storeOrders.id, voucher.orderId));
  if (!order) return null;
  const event = getDayPass(order.productId ?? undefined);
  if (!event?.eventDate || !event.preorder) return null;
  return { voucher, order, event, preorder: event.preorder };
}

export async function getPreorder(code: string): Promise<PreorderView | null> {
  const found = await loadByCode(code);
  if (!found) return null;
  const { order, event, preorder } = found;
  const guests = order.dayPassPax ?? 0;
  const choices = cleanChoices(order.eventPreorder, preorder.options);
  return {
    code,
    event_name: event.name,
    event_date: event.eventDate!,
    start_time: event.startTime ?? null,
    buyer_name: order.buyerName,
    guests,
    label: preorder.label,
    options: preorder.options,
    deadline: preorder.deadline,
    open: Date.now() < new Date(preorder.deadline).getTime(),
    choices,
    complete: guests > 0 && sum(choices) === guests,
  };
}

/** Save the full set of choices; they must add up to the number of guests. */
export async function savePreorder(
  code: string,
  raw: unknown,
): Promise<PreorderView | { error: PreorderError }> {
  const found = await loadByCode(code);
  if (!found) return { error: "not_found" };
  const { order, preorder } = found;
  if (Date.now() >= new Date(preorder.deadline).getTime()) {
    return { error: "closed" };
  }
  // Reject unknown options or bad counts rather than silently dropping them.
  if (!raw || typeof raw !== "object") return { error: "invalid" };
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(v);
    if (!preorder.options.includes(k) || !Number.isInteger(n) || n < 0) {
      return { error: "invalid" };
    }
  }
  const choices = cleanChoices(raw, preorder.options);
  if (sum(choices) !== (order.dayPassPax ?? 0)) return { error: "invalid" };
  await db
    .update(storeOrders)
    .set({ eventPreorder: choices, updatedAt: new Date() })
    .where(eq(storeOrders.id, order.id));
  return (await getPreorder(code))!;
}

export interface AdminPreorderRow {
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

export interface AdminEventPreorders {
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
  bookings: AdminPreorderRow[];
}

/** Every event with a pre-order: its live bookings, choices and totals. */
export async function listEventPreorders(): Promise<AdminEventPreorders[]> {
  const out: AdminEventPreorders[] = [];
  for (const event of DAY_PASSES) {
    if (!event.eventDate || !event.preorder) continue;
    const rows = await db
      .select({ order: storeOrders, voucher: storeVouchers })
      .from(dayPassBookings)
      .innerJoin(storeOrders, eq(storeOrders.id, dayPassBookings.orderId))
      .leftJoin(storeVouchers, eq(storeVouchers.orderId, storeOrders.id))
      .where(
        and(
          eq(dayPassBookings.productId, event.id),
          eq(dayPassBookings.status, "booked"),
        ),
      );
    const totals: Record<string, number> = {};
    let guests = 0;
    let missing = 0;
    const bookings: AdminPreorderRow[] = rows.map(({ order, voucher }) => {
      const pax = order.dayPassPax ?? 0;
      const choices = cleanChoices(order.eventPreorder, event.preorder!.options);
      for (const [k, n] of Object.entries(choices)) totals[k] = (totals[k] ?? 0) + n;
      guests += pax;
      missing += Math.max(0, pax - sum(choices));
      return {
        order_number: order.orderNumber,
        buyer_name: order.buyerName,
        buyer_email: order.buyerEmail,
        buyer_phone: order.buyerPhone,
        voucher_code: voucher?.code ?? null,
        guests: pax,
        currency: order.currency,
        total_minor: Number(order.totalMinor),
        choices,
        complete: pax > 0 && sum(choices) === pax,
      };
    });
    out.push({
      product_id: event.id,
      event_name: event.name,
      event_date: event.eventDate,
      start_time: event.startTime ?? null,
      label: event.preorder.label,
      deadline: event.preorder.deadline,
      options: event.preorder.options,
      capacity: event.eventCapacity ?? null,
      guests,
      totals,
      missing_guests: missing,
      bookings,
    });
  }
  return out;
}

const REMINDER_WINDOW_MS = 72 * 3600_000;

/**
 * Once per booking, email guests who haven't finished their pre-order when the
 * deadline is less than 72 hours away. Claimed with a conditional update so a
 * re-run or a second process never sends twice; a failed send is released.
 */
export async function sendDuePreorderReminders(): Promise<number> {
  let sent = 0;
  const now = Date.now();
  for (const event of DAY_PASSES) {
    if (!event.eventDate || !event.preorder) continue;
    const deadline = new Date(event.preorder.deadline).getTime();
    if (now >= deadline || now < deadline - REMINDER_WINDOW_MS) continue;

    const rows = await db
      .select({ order: storeOrders, voucher: storeVouchers })
      .from(dayPassBookings)
      .innerJoin(storeOrders, eq(storeOrders.id, dayPassBookings.orderId))
      .innerJoin(storeVouchers, eq(storeVouchers.orderId, storeOrders.id))
      .where(
        and(
          eq(dayPassBookings.productId, event.id),
          eq(dayPassBookings.status, "booked"),
          eq(storeVouchers.status, "active"),
          isNull(storeOrders.eventPreorderRemindedAt),
        ),
      );
    for (const { order, voucher } of rows) {
      const pax = order.dayPassPax ?? 0;
      const choices = cleanChoices(order.eventPreorder, event.preorder.options);
      if (pax > 0 && sum(choices) === pax) continue;
      const url = preorderUrl(voucher.code);
      if (!url) continue;

      const [claimed] = await db
        .update(storeOrders)
        .set({ eventPreorderRemindedAt: new Date() })
        .where(
          and(eq(storeOrders.id, order.id), isNull(storeOrders.eventPreorderRemindedAt)),
        )
        .returning({ id: storeOrders.id });
      if (!claimed) continue;

      const when = formatDeadline(event.preorder.deadline);
      const label = event.preorder.label.toLowerCase();
      try {
        await sendEmail({
          to: order.buyerEmail,
          subject: `Please choose your ${label} — ${event.name}`,
          text: `Hello ${order.buyerName},\n\nThank you for booking ${event.name} at ${RESORT.name}. Please choose the ${label} for each of your ${pax} guest${pax === 1 ? "" : "s"} by ${when}:\n${url}\n\nVoucher code: ${voucher.code}`,
          html: `<div style="font-family:Georgia,'Times New Roman',serif;color:#21211f;max-width:560px;margin:0 auto;">
  <h1 style="font-size:22px;color:#1F3A5F;margin:0 0 16px;">${event.name}</h1>
  <p>Hello ${escapeHtml(order.buyerName)},</p>
  <p>Thank you for booking with us. Please choose the <strong>${label}</strong> for each of your ${pax} guest${pax === 1 ? "" : "s"} by <strong>${when}</strong>.</p>
  <p style="margin:24px 0;"><a href="${url}" style="display:inline-block;background:#1F3A5F;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:15px;font-weight:bold;">Choose your ${label}</a></p>
  <p style="color:#6b6b6b;font-size:13px;">Voucher code: ${voucher.code}</p>
</div>`,
        });
        sent++;
      } catch (err) {
        logger.error({ err, orderId: order.id }, "Pre-order reminder failed");
        await db
          .update(storeOrders)
          .set({ eventPreorderRemindedAt: null })
          .where(eq(storeOrders.id, order.id));
      }
    }
  }
  return sent;
}

function escapeHtml(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
