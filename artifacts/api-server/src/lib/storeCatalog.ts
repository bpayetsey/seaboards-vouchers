/**
 * Single source of truth for the storefront campaign. The storefront pulls this
 * from /api/storefront/config so prices can never drift between the page and the
 * server. Prices are validated server-side from this file, so the client can't
 * tamper with them.
 *
 * Default rates/strike-through prices live here, but staff can override them
 * per item from the admin (stored in `store_catalog_price`). `getEffectiveCatalog`
 * merges any overrides onto these defaults, and all pricing goes through it so
 * the storefront, order validation and group split pricing stay consistent.
 */

import { STAY_BLACKOUT_SUMMARY } from "@workspace/voucher-content";
import { LAUNCH_PRICE, launchPriceActive } from "./launchPrice";
import { db, storeCatalogPrices } from "@workspace/db";

export const SYMBOLS: Record<string, string> = {
  eur: "€",
  usd: "$",
  scr: "SCR ",
  gbp: "£",
};

export const SETTINGS = {
  // Prices are shown in SCR per the resort's request. Stripe almost never
  // settles SCR, so when live payments are connected the charge currency will
  // need revisiting (e.g. display SCR but charge EUR). Override with STORE_CURRENCY.
  currency: (process.env.STORE_CURRENCY || "scr").toLowerCase(),
  instalments: Number(process.env.INSTALMENTS || 3),
  intervalDays: Number(process.env.INTERVAL_DAYS || 30),
  // "paid" = issue only when fully paid (safer); "deposit" = issue after instalment 1.
  issueOn: process.env.ISSUE_ON === "deposit" ? "deposit" : "paid",
};

export interface CatalogItem {
  id: string;
  type: "package";
  ribbon: string;
  featured: boolean;
  name: string;
  rate: number;
  was: number;
  minNights: number;
  desc: string;
  feat: string[];
  /** ISO time a limited-time sale price ends; set only while the sale runs. */
  saleEndsAt?: string;
}

export const CATALOG: CatalogItem[] = [
  {
    id: "one-bedroom",
    type: "package",
    ribbon: "One-Bedroom",
    featured: false,
    name: "One-Bedroom Apartment",
    rate: 2300,
    was: 3285,
    minNights: 1,
    desc: "A 58.7 sqm apartment opening to a private balcony with tropical mountain views — ideal for couples or a family with small children.",
    feat: [
      "58.7 sqm with private balcony",
      "Tropical mountain views",
      "Ideal for couples or a family with small children",
      "Half Board included",
      "Valid for 1 year",
      STAY_BLACKOUT_SUMMARY,
    ],
  },
  {
    id: "two-bedroom",
    type: "package",
    ribbon: "Two-Bedroom",
    featured: true,
    name: "Two-Bedroom Apartment",
    rate: 3750,
    was: 5520,
    minNights: 1,
    desc: "A 71.2 sqm apartment with two queen-bed bedrooms (each en-suite), a spacious open-plan living area and a fully equipped kitchen — ideal for families or groups of 4–6 adults.",
    feat: [
      "71.2 sqm open-plan layout",
      "Two queen bedrooms, each en-suite",
      "Fully equipped kitchen",
      "Ideal for families or groups of 4–6 adults",
      "Half Board included",
      "Valid for 1 year",
      STAY_BLACKOUT_SUMMARY,
    ],
  },
  {
    id: "one-bedroom-bb",
    type: "package",
    ribbon: "One-Bedroom · B&B",
    featured: false,
    name: "One-Bedroom Apartment (Bed & Breakfast)",
    rate: 1950,
    was: 0,
    minNights: 1,
    desc: "A 58.7 sqm apartment opening to a private balcony with tropical mountain views — ideal for couples or a family with small children.",
    feat: [
      "58.7 sqm with private balcony",
      "Tropical mountain views",
      "Ideal for couples or a family with small children",
      "Bed & Breakfast included",
      "Valid for 1 year",
      STAY_BLACKOUT_SUMMARY,
    ],
  },
  {
    id: "two-bedroom-bb",
    type: "package",
    ribbon: "Two-Bedroom · B&B",
    featured: false,
    name: "Two-Bedroom Apartment (Bed & Breakfast)",
    rate: 2850,
    was: 0,
    minNights: 1,
    desc: "A 71.2 sqm apartment with two queen-bed bedrooms (each en-suite), a spacious open-plan living area and a fully equipped kitchen — ideal for families or groups of 4–6 adults.",
    feat: [
      "71.2 sqm open-plan layout",
      "Two queen bedrooms, each en-suite",
      "Fully equipped kitchen",
      "Ideal for families or groups of 4–6 adults",
      "Bed & Breakfast included",
      "Valid for 1 year",
      STAY_BLACKOUT_SUMMARY,
    ],
  },
];

export const GIFT = {
  id: "gift",
  type: "gift" as const,
  name: "Gift Voucher for Ezzy Foods - On Site Dine In",
  amounts: [100, 200, 350, 500],
  min: 50,
};

export interface DayPassExtension {
  label: string;
  /** Flat add-on price in the storefront currency. */
  price: number;
}

export interface DayPassOption {
  id: string;
  name: string;
  /**
   * "flat" = one price covering `includedAdults`; "per_person" = adult rate × adults.
   * Children (ages childAges) are always priced at `childRate` on top.
   */
  pricing: "flat" | "per_person";
  rate: number;
  /** Label for the price unit shown to buyers (e.g. "room", "person", "adult"). */
  unit: string;
  /** Maximum party size (adults + children) a single pass covers. */
  maxGuests: number;
  /** Per-child price (ages childAges), includes a kids-menu meal. */
  childRate: number;
  /** Human-readable child age band, e.g. "2–10 years". */
  childAges: string;
  /** Flat passes only: how many adults the flat `rate` covers (e.g. room = 2). */
  includedAdults?: number;
  /** Maximum number of children a single pass covers. */
  maxChildren?: number;
  /** Human-readable access window, e.g. "09:00 – 14:30". */
  hours: string;
  desc: string;
  feat: string[];
  /** Optional flat add-on (e.g. extend the room until 18:00). */
  extension?: DayPassExtension;
  /**
   * Set for one-off ticketed events (e.g. the Christmas Eve dinner). The booking
   * is fixed to this date (YYYY-MM-DD, resort time): guests never pick or move
   * a date, it never counts against the daily day-pass capacity, and the event
   * leaves the storefront once the date has passed.
   */
  eventDate?: string;
  /** Events only: total seats across all bookings (adults + children). */
  eventCapacity?: number;
  /**
   * Events only: guests can no longer book (site, chat, partners) and the event
   * shows as fully booked. Staff can still record a sale within eventCapacity.
   */
  salesClosed?: boolean;
  /** Events only: per-guest price when the buyer chooses to pay in euros. */
  eurRate?: number;
  /** Events only: start time on the event date (HH:MM, resort time). */
  startTime?: string;
  /**
   * Events only: a course guests choose ahead (one choice per guest), due by
   * `deadline` (ISO instant). Chosen after booking via the voucher's link.
   */
  preorder?: EventPreorder;
}

/** One pre-ordered course: guests pick one option per seat. */
export interface PreorderCourse {
  label: string;
  options: string[];
  /** Dishes no longer offered, still shown on bookings that already chose them. */
  retiredOptions?: string[];
  /** Store choices under the bare dish name (the course was once the only one). */
  plainKeys?: boolean;
  /** Portions the kitchen has, for dishes that can run out: { dish: total }. */
  stock?: Record<string, number>;
  /** Taken by staff at the table: never on the guest page, never "missing". */
  staffOnly?: boolean;
  /** How many dishes of this course each guest can have (default 1). */
  perGuest?: number;
}

/**
 * An event's pre-order. Single-course events use `label` + `options`; events
 * with several courses list them in `courses` (then `label` names them all and
 * `options` is every option, for the storefront).
 */
export interface EventPreorder {
  label: string;
  deadline: string;
  options: string[];
  /** Single-course events: see PreorderCourse.retiredOptions. */
  retiredOptions?: string[];
  courses?: PreorderCourse[];
  /** Set false to stop the automatic "please choose" reminder emails. */
  reminders?: boolean;
}

/** The courses guests choose ahead, in menu order. */
export function preorderCourses(p: EventPreorder): PreorderCourse[] {
  return p.courses?.length
    ? p.courses
    : [{ label: p.label, options: p.options, retiredOptions: p.retiredOptions }];
}

const XMAS_COURSES: PreorderCourse[] = [
  {
    label: "Starter",
    options: [
      "Sesame-Seared Tuna on Avocado Salsa, Topped with Tobiko",
      "Teriyaki Beef Maki Roll",
      "Classic Beef Tartare",
      "Garden Leaves with Fresh Orange and Red Onion in Citrus Dressing",
    ],
  },
  {
    label: "Soup",
    options: ["Velouté of Flame-Grilled Pumpkin", "Rustic Minestrone", "Island Fish Bisque"],
  },
  {
    label: "Main course",
    plainKeys: true,
    stock: { "Confit of Duck with Orange Sauce and Sautéed Vegetables": 8 },
    options: [
      "Garden Vegetable Wellington",
      "French Lamb Rack with Lemon and Herbs on Creamy Pomme Purée",
      "Confit of Duck with Orange Sauce and Sautéed Vegetables",
      "Pan-Seared Red Snapper and Prawn on Wilted Spinach and Pomme Purée, with Grilled Vegetables",
    ],
    // Replaced by the lamb on 23 December; bookings that chose it keep it.
    retiredOptions: ["Slow-Braised Short Rib with Shiitake on Creamy Pomme Purée"],
  },
  {
    label: "Dessert",
    options: [
      "Vanilla Crème Brûlée",
      "Traditional Christmas Pudding",
      "Coconut Panna Cotta with Passion Fruit Coulis",
    ],
  },
];

const NYE_COURSES: PreorderCourse[] = [
  {
    label: "Starter",
    options: [
      "Poached Chicken Feuilleté with Wild Mushroom and Leek Fondue, Jus de Poulet",
      "Seared Scallops with Miso Butter, Maitake and Shimeji Mushrooms, Cured Egg Yolk",
      "Burrata & Grilled Peach with Vine Tomato and Basil Oil (vegetarian)",
    ],
  },
  {
    label: "Soup",
    options: [
      "Lobster Bisque with Cognac Cream",
      "Roasted Mushroom Velouté with Truffle Oil (vegetarian)",
    ],
  },
  {
    label: "Sushi",
    options: [
      "Chef's Omakase: Three Nigiri from the Day's Finest Catch",
      "Garden Futomaki with Avocado, Cucumber and Mango (vegetarian)",
    ],
  },
  {
    label: "Main course",
    options: [
      "Beef Tenderloin with Truffle Pomme Mousseline, Asparagus and Red Wine Teriyaki Jus",
      "Lobster & Three-Cheese Ravioli in a Silky Lobster Bisque Sauce",
      "Slow-Braised Lamb Shank with French Pomme Purée and Buttered Seasonal Vegetables",
      "Mushroom & Truffle Risotto (vegetarian)",
    ],
  },
];

const atTable = (label: string, options: string[], perGuest?: number): PreorderCourse => ({
  label,
  options,
  staffOnly: true,
  ...(perGuest ? { perGuest } : {}),
});

/** New Year's Eve in menu order, including what staff take at the table. */
const NYE_SERVICE_COURSES: PreorderCourse[] = [
  atTable(
    "Amuse-bouche",
    [
      "Salmon Nigiri & Dragon Roll",
      "Caprese Crostini (vegetarian)",
      "Marinated Mussel with Crushed Avocado and Tobiko",
      "Beef Rellena with Crisp Pancetta",
    ],
    4,
  ),
  ...NYE_COURSES.slice(0, 3),
  atTable("Palate cleanser", ["Champagne & Mango Granita", "Pineapple & Mint Sorbet"]),
  ...NYE_COURSES.slice(3),
  atTable("Dessert", [
    "Chocolate Fondant with Vanilla Bean Ice Cream and Fresh Strawberries",
    "Mango & Passion Fruit Pavlova with Passion Fruit Coulis",
  ]),
  atTable("Drink", ["Wine", "Beer", "Cocktail"]),
];

/**
 * Day Passes are fixed-price, same-day experiences sold as vouchers. They reuse
 * the storefront order → Stripe → voucher pipeline (no DB migration: prices are
 * server-authoritative here and the issued voucher simply carries the paid
 * value). Flat passes charge one price covering the included adults; per-person
 * passes charge the adult rate per adult. Children (ages childAges) are priced at
 * childRate on top of either, up to each option's maxGuests / maxChildren.
 */
export const DAY_PASSES: DayPassOption[] = [
  {
    id: "day-pass-room",
    name: "Day Pass with Room",
    pricing: "flat",
    rate: 1950,
    unit: "room",
    includedAdults: 2,
    maxChildren: 2,
    maxGuests: 4,
    childRate: 295,
    childAges: "2–10 years",
    hours: "09:00 – 14:30",
    desc: "A private One-Bedroom room for the day with breakfast and lunch — perfect for a couple's island escape.",
    feat: [
      "Private One-Bedroom room (09:00 – 14:30)",
      "À la carte breakfast",
      "Lunch — 1 main course per person",
      "Pool & day-bed access",
      "For 2 adults",
      "Add up to 2 children (2–10 yrs) at SCR 295 each, incl. kids-menu meal",
    ],
    extension: { label: "Extend the room until 18:00", price: 585 },
  },
  {
    id: "day-pass-bnl",
    name: "Day Pass — Breakfast & Lunch",
    pricing: "per_person",
    rate: 795,
    unit: "person",
    maxGuests: 10,
    childRate: 495,
    childAges: "2–10 years",
    hours: "09:00 – 16:00",
    desc: "Breakfast and lunch with full pool and day-bed access — no room.",
    feat: [
      "Access 09:00 – 16:00",
      "À la carte breakfast",
      "Lunch",
      "Pool & day-bed access",
      "Children (2–10 yrs): SCR 495 each, incl. kids-menu meal",
    ],
  },
  {
    id: "day-pass-pool",
    name: "Day Pass — Pool & Lunch",
    pricing: "per_person",
    rate: 550,
    unit: "adult",
    maxGuests: 10,
    childRate: 295,
    childAges: "2–10 years",
    hours: "09:00 – 16:00",
    desc: "Pool and day-bed access with lunch included — the easy way to spend a day at The Seaboards.",
    feat: [
      "Access 09:00 – 16:00",
      "Pool & day-bed access",
      "Lunch included",
      "Children (2–10 yrs): SCR 295 each, incl. kids-menu meal",
    ],
  },
  {
    id: "christmas-eve-dinner-2026",
    name: "Christmas Eve Dinner",
    pricing: "per_person",
    rate: 1250,
    unit: "guest",
    maxGuests: 24,
    maxChildren: 0,
    childRate: 1250,
    childAges: "all ages",
    hours: "Thursday 24 December 2026 · 18:30",
    eventDate: "2026-12-24",
    // 24 chairs, less 2 lost to parties of three at a table.
    eventCapacity: 22,
    salesClosed: true,
    eurRate: 82,
    startTime: "18:30",
    preorder: {
      label: "Starter, soup, main course and dessert",
      deadline: "2026-12-24T12:00:00+04:00",
      options: XMAS_COURSES.flatMap((c) => c.options),
      courses: XMAS_COURSES,
      reminders: false,
    },
    desc: "Our festive Christmas Eve set menu at The Seaboards, catered by Ezzy Foods. Seats are limited and prepaid in full to secure your booking.",
    feat: [
      "Welcome drink: Christmas Punch with rum, cinnamon and orange",
      "Four amuse-bouche",
      "Starter, soup, main course and dessert from the festive menu",
      "Starter, soup, main course and dessert pre-ordered per guest by 24 December, 12:00",
      "A bottle of house wine per table: red, white or rosé",
      "SCR 1,250 or €82 per guest, all ages",
    ],
  },
  {
    id: "new-years-eve-dinner-2026",
    name: "New Year's Eve Gala Dinner",
    pricing: "per_person",
    rate: 1750,
    unit: "guest",
    maxGuests: 24,
    maxChildren: 0,
    childRate: 1750,
    childAges: "all ages",
    hours: "Thursday 31 December 2026 · 19:30",
    eventDate: "2026-12-31",
    eventCapacity: 24,
    salesClosed: true,
    eurRate: 115,
    startTime: "19:30",
    preorder: {
      label: "Starter, soup, sushi and main course",
      // Reopened from 28 December, 19:30 (72 hours before) for late bookings.
      deadline: "2026-12-31T12:00:00+04:00",
      // No automatic emails after reopening; staff send the links themselves.
      reminders: false,
      options: NYE_COURSES.flatMap((c) => c.options),
      courses: NYE_SERVICE_COURSES,
    },
    desc: "Our seven-course New Year's Eve gala menu at The Seaboards, catered by Ezzy Foods. Seats are limited and prepaid in full to secure your booking.",
    feat: [
      "Welcome drink on arrival",
      "Seven courses: amuse-bouche, starter, soup, sushi, palate cleanser, main course and dessert",
      "A glass of wine, beer or cocktail with dinner",
      "At midnight: a glass of Moët & Chandon, tropical fruit platter, petit fours and matcha truffles",
      "Starter, soup, sushi and main course pre-ordered per guest by 31 December, 12:00",
      "SCR 1,750 or €115 per guest, all ages",
    ],
  },
];

/** True for one-off ticketed events (fixed date, own seat limit). */
export function isEventPass(productId?: string | null): boolean {
  return !!getDayPass(productId ?? undefined)?.eventDate;
}

export function getDayPass(id?: string): DayPassOption | undefined {
  if (!id) return undefined;
  return DAY_PASSES.find((d) => d.id === id);
}

/**
 * Day passes that support booking a specific visit date — the two per-person
 * passes (Breakfast & Lunch, Pool & Lunch). The "Day Pass with Room" is always
 * undated and never reserves a calendar slot.
 */
export const DATABLE_DAY_PASS_IDS = new Set(["day-pass-bnl", "day-pass-pool"]);

export function isDatableDayPass(productId?: string | null): boolean {
  return !!productId && DATABLE_DAY_PASS_IDS.has(productId);
}

/**
 * Server-validated party size (adults + children) for a day-pass order. Returns
 * null for non-day-pass orders or invalid selections, mirroring `priceFor`'s
 * bounds so pax can never be client-driven.
 */
export function paxFor({
  productId,
  type,
  adults,
  children,
}: {
  productId?: string;
  type?: string;
  adults?: number;
  children?: number;
}): number | null {
  if (type !== "day_pass") return null;
  const opt = getDayPass(productId);
  if (!opt) return null;
  const kids = Number(children ?? 0);
  if (!Number.isInteger(kids) || kids < 0) return null;
  if (opt.maxChildren != null && kids > opt.maxChildren) return null;
  let adultCount: number;
  if (opt.pricing === "flat") {
    adultCount = opt.includedAdults ?? 1;
  } else {
    adultCount = Number(adults);
    if (!Number.isInteger(adultCount) || adultCount < 1) return null;
  }
  const pax = adultCount + kids;
  if (pax < 1 || pax > opt.maxGuests) return null;
  return pax;
}

/**
 * The catalog with any staff price overrides applied. Falls back to the
 * built-in defaults if the overrides can't be read, so the storefront never
 * goes dark over a transient DB issue.
 */
export async function getEffectiveCatalog(
  opts: { includeSale?: boolean } = {},
): Promise<CatalogItem[]> {
  const includeSale = opts.includeSale ?? true;
  let overrides: Record<string, { rate: number; was: number }> = {};
  try {
    const rows = await db.select().from(storeCatalogPrices);
    overrides = Object.fromEntries(
      rows.map((r) => [r.itemId, { rate: r.rate, was: r.was }]),
    );
  } catch {
    overrides = {};
  }
  return CATALOG.map((item) => {
    const o = overrides[item.id];
    const base = o ? { ...item, rate: o.rate, was: o.was } : item;
    // Limited-time sale: lower price, regular price struck through. Auto-expires.
    if (
      includeSale &&
      item.id === LAUNCH_PRICE.productId &&
      launchPriceActive() &&
      LAUNCH_PRICE.rate < base.rate
    ) {
      return {
        ...base,
        was: Math.max(base.rate, base.was),
        rate: LAUNCH_PRICE.rate,
        saleEndsAt: LAUNCH_PRICE.until.toISOString(),
      };
    }
    return base;
  });
}

/**
 * Day passes with any staff price overrides applied (rate and/or child rate).
 * Falls back to the built-in defaults if the overrides can't be read, so the
 * storefront never goes dark over a transient DB issue.
 */
export async function getEffectiveDayPasses(): Promise<DayPassOption[]> {
  let overrides: Record<string, { rate: number; childRate: number | null }> =
    {};
  try {
    const rows = await db.select().from(storeCatalogPrices);
    overrides = Object.fromEntries(
      rows.map((r) => [r.itemId, { rate: r.rate, childRate: r.childRate }]),
    );
  } catch {
    overrides = {};
  }
  return DAY_PASSES.map((opt) => {
    const o = overrides[opt.id];
    if (!o) return opt;
    const childRate = o.childRate ?? opt.childRate;
    return {
      ...opt,
      rate: o.rate,
      childRate,
      feat: opt.feat.map((line) => withChildRate(line, childRate)),
    };
  });
}

/**
 * Child-price bullet lines carry a hard-coded amount in the built-in catalog.
 * When staff override the child rate in the admin, rewrite that amount so the
 * displayed description always matches what is actually charged.
 */
function withChildRate(line: string, childRate: number): string {
  if (!/child/i.test(line) || !/SCR\s*[\d,]+\s*each/i.test(line)) return line;
  if (childRate <= 0) {
    return line.replace(/at SCR\s*[\d,]+\s*each/i, "at no extra charge")
      .replace(/:\s*SCR\s*[\d,]+\s*each/i, ": no extra charge");
  }
  return line.replace(
    /SCR\s*[\d,]+(\s*each)/i,
    `SCR ${childRate.toLocaleString("en-US")}$1`,
  );
}

/** Validate an incoming order against the catalog so the price can't be tampered with. */
export async function priceFor({
  productId,
  type,
  amount,
  nights,
  adults,
  children,
  extension,
}: {
  productId?: string;
  type?: string;
  amount?: number;
  nights?: number;
  adults?: number;
  children?: number;
  extension?: boolean;
}): Promise<number | null> {
  if (type === "gift") {
    const a = Number(amount);
    if (!Number.isFinite(a) || a < GIFT.min) return null;
    return Math.round(a * 100) / 100;
  }
  if (type === "day_pass") {
    const dayPasses = await getEffectiveDayPasses();
    const opt = dayPasses.find((d) => d.id === productId);
    if (!opt) return null;
    const kids = Number(children ?? 0);
    if (!Number.isInteger(kids) || kids < 0) return null;
    if (opt.maxChildren != null && kids > opt.maxChildren) return null;
    let pax: number;
    let total: number;
    if (opt.pricing === "flat") {
      pax = opt.includedAdults ?? 1;
      total = opt.rate;
    } else {
      pax = Number(adults);
      if (!Number.isInteger(pax) || pax < 1) return null;
      total = opt.rate * pax;
    }
    if (pax + kids < 1 || pax + kids > opt.maxGuests) return null;
    total += kids * opt.childRate;
    if (extension && opt.extension) total += opt.extension.price;
    return Math.round(total * 100) / 100;
  }
  const catalog = await getEffectiveCatalog();
  const item = catalog.find((v) => v.id === productId);
  if (!item) return null;
  const n = Number(nights);
  if (!Number.isInteger(n) || n < item.minNights) return null;
  return Math.round(item.rate * n * 100) / 100;
}

export function nameFor({
  productId,
  type,
  nights,
  adults,
  children,
  extension,
}: {
  productId?: string;
  type?: string;
  nights?: number;
  adults?: number;
  children?: number;
  extension?: boolean;
}): string {
  if (type === "gift") return GIFT.name;
  if (type === "day_pass") {
    const opt = getDayPass(productId);
    if (!opt) return "Day Pass";
    let name = opt.name;
    const pax = opt.pricing === "flat" ? (opt.includedAdults ?? 1) : Number(adults);
    const kids = Number(children ?? 0);
    const parts: string[] = [];
    if (Number.isInteger(pax) && pax > 0) {
      parts.push(
        opt.eventDate
          ? `${pax} guest${pax === 1 ? "" : "s"}`
          : `${pax} adult${pax === 1 ? "" : "s"}`,
      );
    }
    if (Number.isInteger(kids) && kids > 0) {
      parts.push(`${kids} child${kids === 1 ? "" : "ren"}`);
    }
    if (parts.length) name += ` — ${parts.join(", ")}`;
    if (extension && opt.extension) name += " + room extension to 18:00";
    return name;
  }
  const item = CATALOG.find((v) => v.id === productId);
  if (!item) return "Voucher";
  const n = Number(nights);
  if (Number.isInteger(n) && n > 0) {
    return `${item.name} — ${n} night${n === 1 ? "" : "s"}`;
  }
  return item.name;
}
