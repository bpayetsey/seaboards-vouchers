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
import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { db, storeOrders, storeVouchers, dayPassBookings } from "@workspace/db";
import { RESORT } from "@workspace/voucher-content";
import { DAY_PASSES, getDayPass, preorderCourses, type PreorderCourse } from "./storeCatalog";
import { sendEmail } from "./sendgridClient";
import { logger } from "./logger";

export interface PreorderCourseView {
  label: string;
  options: string[];
  choices: Record<string, number>;
  complete: boolean;
  /** Limited dishes: the most this booking can have of each. */
  limits?: Record<string, number>;
}

export interface PreorderView {
  code: string;
  event_name: string;
  event_date: string;
  start_time: string | null;
  buyer_name: string;
  guests: number;
  /** Names every pre-ordered course, e.g. "Main course". */
  label: string;
  deadline: string;
  open: boolean;
  courses: PreorderCourseView[];
  complete: boolean;
  /** Courses already on record that the guest page does not list. */
  noted: string[];
}

export type PreorderError = "not_found" | "closed" | "invalid" | "sold_out";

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

/**
 * Stored key for one option. Single-course events keep the plain option name
 * (as the Christmas Eve bookings were saved); multi-course events prefix the
 * course so options never collide.
 */
function keyFor(courses: PreorderCourse[], course: PreorderCourse, opt: string): string {
  return courses.length === 1 || course.plainKeys ? opt : `${course.label}: ${opt}`;
}

/** A course's current options, plus any retired ones present in `counts`. */
function shownOptions(course: PreorderCourse, counts: Record<string, number>): string[] {
  const kept = (course.retiredOptions ?? []).filter((o) => (counts[o] ?? 0) > 0);
  return [...course.options, ...kept];
}

/** Stored { key: count } → per-course { option: count } (unknown keys dropped). */
function courseChoices(raw: unknown, courses: PreorderCourse[]): Record<string, number>[] {
  const stored = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  // The Christmas Eve salad lost its pomegranate after some guests had ordered it.
  const src = Object.fromEntries(
    Object.entries(stored).map(([k, v]) => [k.replace(", Pomegranate and", " and"), v]),
  );
  return courses.map((course) => {
    const out: Record<string, number> = {};
    for (const opt of [...course.options, ...(course.retiredOptions ?? [])]) {
      const n = Number(src[keyFor(courses, course, opt)] ?? 0);
      if (Number.isInteger(n) && n > 0) out[opt] = n;
    }
    return out;
  });
}

const sum = (c: Record<string, number>) =>
  Object.values(c).reduce((a, b) => a + b, 0);

/** Guests still missing a choice: the worst course decides. */
function missingGuests(
  pax: number,
  courses: PreorderCourse[],
  perCourse: Record<string, number>[],
): number {
  return Math.max(0, ...perCourse.map((c, i) => (courses[i].staffOnly ? 0 : pax - sum(c))));
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * For each limited dish, the most one booking can order: the stock less what
 * every other live booking for the event already has.
 */
async function dishLimits(
  run: typeof db | Tx,
  productId: string,
  orderId: string,
  courses: PreorderCourse[],
): Promise<Record<string, number>[]> {
  if (!courses.some((c) => c.stock)) return courses.map(() => ({}));
  const others = await run
    .select({ preorder: storeOrders.eventPreorder })
    .from(dayPassBookings)
    .innerJoin(storeOrders, eq(storeOrders.id, dayPassBookings.orderId))
    .where(
      and(
        eq(dayPassBookings.productId, productId),
        eq(dayPassBookings.status, "booked"),
        ne(storeOrders.id, orderId),
      ),
    );
  const taken = others.map((o) => courseChoices(o.preorder, courses));
  return courses.map((course, i) =>
    Object.fromEntries(
      Object.entries(course.stock ?? {}).map(([dish, total]) => [
        dish,
        Math.max(0, total - taken.reduce((n, t) => n + (t[i][dish] ?? 0), 0)),
      ]),
    ),
  );
}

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
  const courses = preorderCourses(preorder);
  const chosen = courseChoices(order.eventPreorder, courses);
  const limits = await dishLimits(db, event.id, order.id, courses);
  const views = courses.map((c, i) => ({
    ...(c.stock ? { limits: limits[i] } : {}),
    label: c.label,
    options: shownOptions(c, chosen[i]),
    choices: chosen[i],
    complete: guests > 0 && sum(chosen[i]) === guests,
  }));
  return {
    code,
    event_name: event.name,
    event_date: event.eventDate!,
    start_time: event.startTime ?? null,
    buyer_name: order.buyerName,
    guests,
    label: preorder.label,
    deadline: preorder.deadline,
    open: Date.now() < new Date(preorder.deadline).getTime(),
    courses: views,
    complete: views.every((v, i) => courses[i].staffOnly || v.complete),
    noted: [],
  };
}

/** A course this booking ordered a since-removed dish in. */
function isLocked(course: PreorderCourse, chosen: Record<string, number>): boolean {
  return (course.retiredOptions ?? []).some((o) => (chosen[o] ?? 0) > 0);
}

/**
 * What the guest sees. A dish taken off the menu never appears on the public
 * page: a course that includes one is shown only as "already noted" and its
 * stored choices are left exactly as they are.
 */
export async function getGuestPreorder(code: string): Promise<PreorderView | null> {
  const view = await getPreorder(code);
  const found = await loadByCode(code);
  if (!view || !found) return view;
  const courses = preorderCourses(found.preorder);
  const locked = courses.filter((c, i) => isLocked(c, view.courses[i].choices)).map((c) => c.label);
  const staffOnly = courses.filter((c) => c.staffOnly).map((c) => c.label);
  const shown = view.courses
    .filter((c) => !locked.includes(c.label) && !staffOnly.includes(c.label))
    .map((c, _i) => ({
      ...c,
      options: c.options.filter(
        (o) => !courses.some((k) => k.retiredOptions?.includes(o)),
      ),
    }));
  return { ...view, courses: shown, noted: locked, complete: shown.every((c) => c.complete) };
}

/**
 * Save the full set of choices: { [course]: { option: count } }, each course
 * adding up to the number of guests. A single-course event also accepts the
 * older flat { option: count } body.
 */
export async function savePreorder(
  code: string,
  raw: unknown,
  /** Staff can enter or change choices after the guest deadline. */
  opts: { staff?: boolean } = {},
): Promise<PreorderView | { error: PreorderError }> {
  const found = await loadByCode(code);
  if (!found) return { error: "not_found" };
  const { order, preorder } = found;
  if (!opts.staff && Date.now() >= new Date(preorder.deadline).getTime()) {
    return { error: "closed" };
  }
  if (!raw || typeof raw !== "object") return { error: "invalid" };
  const courses = preorderCourses(preorder);
  let byCourse = raw as Record<string, unknown>;
  if (courses.length === 1 && !(courses[0].label in byCourse)) {
    byCourse = { [courses[0].label]: raw };
  }
  const pax = order.dayPassPax ?? 0;
  const stored: Record<string, number> = {};
  // Reject unknown courses/options or bad counts rather than silently dropping them.
  for (const k of Object.keys(byCourse)) {
    if (!courses.some((c) => c.label === k)) return { error: "invalid" };
  }
  const before = courseChoices(order.eventPreorder, courses);
  for (const [index, course] of courses.entries()) {
    // Guests cannot change a course the public page does not list.
    if (!opts.staff && (course.staffOnly || isLocked(course, before[index]))) {
      for (const [opt, n] of Object.entries(before[index])) stored[keyFor(courses, course, opt)] = n;
      continue;
    }
    // Staff may record only what they know so far; guests choose every course.
    const picks = byCourse[course.label] ?? (opts.staff ? {} : null);
    if (!picks || typeof picks !== "object") return { error: "invalid" };
    let total = 0;
    for (const [opt, v] of Object.entries(picks as Record<string, unknown>)) {
      const n = Number(v);
      // Dishes taken off the menu are closed to guests (a zero is how one gets
      // swapped out), but staff can still record one the kitchen is serving.
      const retired = course.retiredOptions?.includes(opt) ?? false;
      if (retired && n === 0) continue;
      // A guest may keep a retired dish they had already ordered.
      const offered =
        course.options.includes(opt) ||
        (retired && (opts.staff || n <= (before[index][opt] ?? 0)));
      if (!offered || !Number.isInteger(n) || n < 0) {
        return { error: "invalid" };
      }
      if (n > 0) stored[keyFor(courses, course, opt)] = n;
      total += n;
    }
    if (opts.staff ? total > pax * (course.perGuest ?? 1) : total !== pax) return { error: "invalid" };
  }
  // Check limited dishes and save under one lock, so two bookings saving at the
  // same moment cannot both take the last portion.
  const soldOut = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${found.event.id}))`);
    const limits = await dishLimits(tx, found.event.id, order.id, courses);
    const wanted = courseChoices(stored, courses);
    const over = courses.some((_c, i) =>
      Object.entries(limits[i]).some(
        // Keeping what a booking already has is always allowed.
        ([dish, max]) => (wanted[i][dish] ?? 0) > Math.max(max, before[i][dish] ?? 0),
      ),
    );
    if (over) return true;
    await tx
      .update(storeOrders)
      .set({ eventPreorder: stored, updatedAt: new Date() })
      .where(eq(storeOrders.id, order.id));
    return false;
  });
  if (soldOut) return { error: "sold_out" };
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
  /** One { option: count } per course, in course order. */
  choices: Record<string, number>[];
  complete: boolean;
}

export interface AdminEventPreorders {
  product_id: string;
  event_name: string;
  event_date: string;
  start_time: string | null;
  label: string;
  deadline: string;
  capacity: number | null;
  guests: number;
  /** Kitchen totals per course. */
  courses: {
    label: string;
    per_guest: number;
    options: string[];
    totals: Record<string, number>;
  }[];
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
    const courses = preorderCourses(event.preorder);
    const totals = courses.map(() => ({}) as Record<string, number>);
    let guests = 0;
    let missing = 0;
    const bookings: AdminPreorderRow[] = rows.map(({ order, voucher }) => {
      const pax = order.dayPassPax ?? 0;
      const choices = courseChoices(order.eventPreorder, courses);
      choices.forEach((c, i) => {
        for (const [k, n] of Object.entries(c)) totals[i][k] = (totals[i][k] ?? 0) + n;
      });
      guests += pax;
      const miss = missingGuests(pax, courses, choices);
      missing += miss;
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
        complete: pax > 0 && miss === 0,
      };
    });
    out.push({
      product_id: event.id,
      event_name: event.name,
      event_date: event.eventDate,
      start_time: event.startTime ?? null,
      label: event.preorder.label,
      deadline: event.preorder.deadline,
      capacity: event.eventCapacity ?? null,
      guests,
      courses: courses.map((c, i) => ({
        label: c.label,
        per_guest: c.perGuest ?? 1,
        options: shownOptions(c, totals[i]),
        totals: totals[i],
      })),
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
    if (!event.eventDate || !event.preorder || event.preorder.reminders === false) continue;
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
      const courses = preorderCourses(event.preorder);
      const choices = courseChoices(order.eventPreorder, courses);
      if (pax > 0 && missingGuests(pax, courses, choices) === 0) continue;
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
      const button = preorderButton(event.preorder.label, preorderCourses(event.preorder).length);
      try {
        await sendEmail({
          to: order.buyerEmail,
          subject: `Please choose your ${label} — ${event.name}`,
          text: `Hello ${order.buyerName},\n\nThank you for booking ${event.name} at ${RESORT.name}. Please choose the ${label} for each of your ${pax} guest${pax === 1 ? "" : "s"} by ${when}:\n${url}\n\nVoucher code: ${voucher.code}`,
          html: `<div style="font-family:Georgia,'Times New Roman',serif;color:#21211f;max-width:560px;margin:0 auto;">
  <h1 style="font-size:22px;color:#1F3A5F;margin:0 0 16px;">${event.name}</h1>
  <p>Hello ${escapeHtml(order.buyerName)},</p>
  <p>Thank you for booking with us. Please choose the <strong>${label}</strong> for each of your ${pax} guest${pax === 1 ? "" : "s"} by <strong>${when}</strong>.</p>
  <p style="margin:24px 0;"><a href="${url}" style="display:inline-block;background:#1F3A5F;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:15px;font-weight:bold;">${button}</a></p>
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

/** Button text for the pre-order link: "Choose your main course" / "Choose your dishes". */
export function preorderButton(label: string, courseCount: number): string {
  return courseCount > 1 ? "Choose your dishes" : `Choose your ${label.toLowerCase()}`;
}

function escapeHtml(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
