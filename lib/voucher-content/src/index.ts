/**
 * Single source of truth for Seaboards Golden Jubilee voucher content.
 *
 * Both the on-page `/terms` route (web artifact) and the downloadable A4 voucher
 * PDF (api-server) render the resort branding and Terms & Conditions from this
 * module so the two can never drift apart.
 *
 * The clauses below are the *condensed essentials* — deliberately concise so the
 * voucher code, value and the full T&C fit on a single A4 page.
 */

export const RESORT = {
  name: "The Seaboards Apartments",
  location: "Anse \u00e0 la Mouche \u00b7 Mah\u00e9 \u00b7 Seychelles",
  offerTitle: "Golden Jubilee Stay Voucher",
  jubileeTagline: "Seychelles Golden Jubilee \u00b7 50 Years \u00b7 1976\u20132026",
  reservationsPhone: "+248 4 303 151",
} as const;

export interface TermsSection {
  /** Short section title, e.g. "The Offer". */
  title: string;
  /** One or more self-contained clauses written in plain prose. */
  clauses: string[];
}

/**
 * Condensed Terms & Conditions for the Golden Jubilee Stay Voucher. Every
 * essential legal point from the full offer terms is preserved here in compact
 * form. When the offer rates, dates, blackout windows or perks change, update
 * these clauses (and the storefront offer copy) together.
 */
export const VOUCHER_TERMS: TermsSection[] = [
  {
    title: "1. The Offer",
    clauses: [
      "Golden Jubilee Stay Vouchers are sold per room, per night, on a Half-Board basis and are fully stackable, with a minimum stay of one (1) night.",
      "Jubilee Half-Board rates: One-Bedroom Apartment (up to 2 adults) SCR 2,300 per night; Two-Bedroom Apartment (up to 4 persons) SCR 3,750 per night. Each voucher is valid only for the apartment type purchased.",
    ],
  },
  {
    title: "2. What's Included",
    clauses: [
      "Half Board for the named adult occupants: daily breakfast and a two-course dinner. Beverages are not included unless stated in writing.",
      "Children may stay free on a shared-room basis where capacity allows; a breakfast supplement of SCR 295 per child per day applies.",
      "Golden Fifty perk: the first fifty (50) vouchers sold include one complimentary cocktail or mocktail per adult (max two adults) on one evening of the stay.",
    ],
  },
  {
    title: "3. Payment & Voucher Issue",
    clauses: [
      "Pay in full and the voucher is issued immediately once payment clears.",
      "Pay by three (3) monthly instalments (Instalment 1 at booking, the remainder at 30 and 60 days); the voucher is issued only once the final instalment has cleared.",
    ],
  },
  {
    title: "4. Missed Payments & Credit",
    clauses: [
      "If an instalment is missed, up to three reminders are sent over a 14-day grace period. If still unsettled, the booking is cancelled and all amounts paid convert to non-refundable Ezzy Group Credit (valid 12 months, redeemable at Ezzy Foods or Ezzy Courier \u201cShop & Ship\u201d).",
      "No room amount paid under this offer is refundable in cash.",
    ],
  },
  {
    title: "5. Validity & Blackout Dates",
    clauses: [
      "Vouchers are sold from 27 June 2026 until 30 June 2026 (or until the allocation is exhausted) and are redeemable for stays up to and including 30 June 2027, subject to availability.",
      "Stays may not fall, even partially, within the blackout periods 15 July \u2013 31 August 2026 and 20 December 2026 \u2013 15 January 2027 (inclusive).",
    ],
  },
  {
    title: "6. Booking & Transfers",
    clauses: [
      "All stays are subject to availability at the time of redemption; a voucher does not guarantee any specific date. Reserve early on " +
        RESORT.reservationsPhone +
        " (WhatsApp available).",
      "Vouchers are issued to the named purchaser, may not be re-sold, and may be gifted only with The Seaboards' prior written agreement. This offer cannot be combined with any other promotion and is governed by the laws of the Republic of Seychelles.",
    ],
  },
];

/** Header for Half Board stay vouchers issued from 9 December 2026 (residents' offer). */
export const RESIDENT_STAY_TITLE = "Half Board Stay Voucher";
export const RESIDENT_STAY_TAGLINE = "Resident Rate \u00b7 Anse La Mouche, Mah\u00e9";

const RESIDENT_BLACKOUT_BEFORE_CHANGE =
  "Blackout dates: vouchers cannot be used for stays between 20 December and 15 January.";

/** Short blackout line shown on the storefront before a guest buys. */
export const STAY_BLACKOUT_SUMMARY =
  "Blackout: 20 Dec \u2013 15 Jan, and 15 Jul \u2013 31 Aug 2027";

/**
 * Orders placed from this moment are sold with the added July–August 2027
 * blackout. Earlier buyers keep the terms they paid under.
 */
export const BLACKOUT_2027_SINCE = new Date("2026-12-23T09:28:00Z");

/**
 * Condensed terms printed on Half Board stay vouchers issued from 9 December
 * 2026 (the residents' offer). Vouchers issued before then keep
 * {@link VOUCHER_TERMS} (the Golden Jubilee terms they were sold under).
 */
export const RESIDENT_STAY_TERMS: TermsSection[] = [
  {
    title: "1. The Offer",
    clauses: [
      "Half Board Stay Vouchers are sold per room, per night, at the rate paid at purchase, with a minimum stay of one (1) night. Each voucher is valid only for the apartment type purchased: One-Bedroom Apartment (up to 2 adults) or Two-Bedroom Apartment (up to 4 persons).",
    ],
  },
  {
    title: "2. What's Included",
    clauses: [
      "Half Board for the named adult occupants: daily breakfast and a two-course dinner from the half-board menu. Beverages are not included.",
      "Children may stay free on a shared-room basis where capacity allows; a breakfast supplement of SCR 295 per child per day applies.",
    ],
  },
  {
    title: "3. SCR 500 Food & Beverage Credit",
    clauses: [
      "Special offer: the first one hundred (100) One-Bedroom Half Board vouchers purchased between 9 and 24 December 2026 include a SCR 500 food & beverage credit. Vouchers that include it say so on the front.",
      "The credit is used on one day of the stay at The Seaboards restaurant (Ezzy Foods), on food and drinks beyond the included meals. It cannot be exchanged for cash, gives no change, and any unused balance is forfeited.",
    ],
  },
  {
    title: "4. Payment & Voucher Issue",
    clauses: [
      "Pay in full and the voucher is issued once payment clears. Under a three-payment plan, the voucher is issued once the final instalment has cleared.",
      "If an instalment is missed, up to three reminders are sent over 14 days; if still unpaid, the booking is cancelled and amounts paid convert to non-refundable Ezzy Group Credit (valid 12 months). No amount paid is refundable in cash.",
    ],
  },
  {
    title: "5. Validity & Booking",
    clauses: [
      "Vouchers are valid for twelve (12) months from purchase, until the date shown on the voucher. Stays must be booked at least two (2) weeks before arrival on " +
        RESORT.reservationsPhone +
        " (WhatsApp available) and are subject to availability.",
      RESIDENT_BLACKOUT_BEFORE_CHANGE,
      "Vouchers may not be re-sold and cannot be combined with any other promotion. This offer is governed by the laws of the Republic of Seychelles.",
    ],
  },
];

/** {@link RESIDENT_STAY_TERMS} for orders placed from {@link BLACKOUT_2027_SINCE}. */
export const RESIDENT_STAY_TERMS_2027: TermsSection[] = RESIDENT_STAY_TERMS.map((section) => ({
  ...section,
  clauses: section.clauses.map((clause) =>
    clause === RESIDENT_BLACKOUT_BEFORE_CHANGE
      ? "Blackout dates: vouchers cannot be used for stays between 20 December and 15 January, or between 15 July and 31 August 2027 (all dates inclusive). A stay may not fall, even partially, within a blackout period."
      : clause,
  ),
}));

/**
 * Condensed Day Pass Terms & Conditions. Day Passes are a separate product from
 * the Golden Jubilee Stay Voucher and are issued through the same storefront →
 * Stripe → voucher pipeline. This array is rendered on a Day Pass voucher PDF in
 * place of {@link VOUCHER_TERMS}. Keep it in sync with the Day Passes section of
 * {@link VOUCHER_TERMS_FULL} and the storefront Day Pass catalog on substantive
 * points (prices, guest limits, operating days, validity).
 */
export const DAY_PASS_TERMS: TermsSection[] = [
  {
    title: "1. The Day Pass",
    clauses: [
      "Day Passes are fixed-price, same-day experiences at The Seaboards, sold as vouchers and separate from the Golden Jubilee Stay Voucher offer. Day Pass with Room SCR 1,950 (private One-Bedroom for 2 adults, 09:00\u201314:30); Day Pass \u2014 Breakfast & Lunch SCR 795 per person (09:00\u201316:00); Day Pass \u2014 Pool & Lunch SCR 550 per person (09:00–16:00).",
      "A single Breakfast & Lunch or Pool & Lunch pass covers a maximum of ten (10) guests. The Day Pass with Room covers 2 adults and may add up to 2 children. Children aged 2\u201310 years are SCR 295 each on the Day Pass with Room and Pool & Lunch passes, and SCR 495 each on the Breakfast & Lunch pass (including a kids-menu meal); guests aged 11 and over pay the adult rate.",
    ],
  },
  {
    title: "2. What's Included",
    clauses: [
      "Each pass includes pool and day-bed access and lunch (one main course per person); the Room and Breakfast & Lunch passes also include \u00e0 la carte breakfast. Beverages are not included unless stated in writing.",
      "No outside alcohol may be brought onto the premises, except by guests of the Day Pass with Room.",
      "The Day Pass with Room may be extended until 18:00 for an additional SCR 585 per room, subject to availability.",
    ],
  },
  {
    title: "3. Payment & Voucher Issue",
    clauses: [
      "Pay in full and the voucher is issued immediately once payment clears.",
      "Pay by three (3) monthly instalments (Instalment 1 at booking, the remainder at 30 and 60 days); the voucher is issued only once the final instalment has cleared.",
    ],
  },
  {
    title: "4. Missed Payments & Credit",
    clauses: [
      "If an instalment is missed, up to three reminders are sent over a 14-day grace period. If still unsettled, the booking is cancelled and all amounts paid convert to non-refundable Ezzy Group Credit (valid 12 months). No amount paid for a Day Pass is refundable in cash.",
    ],
  },
  {
    title: "5. Validity & Booking",
    clauses: [
      "Day Pass vouchers are valid for twelve (12) months from the date of issue and are sold year-round with no blackout dates.",
      "Per-person Day Passes (Breakfast & Lunch and Pool & Lunch) may be booked for a specific visit date at the time of purchase, subject to live availability, or bought undated as a gift and assigned a date later from your account. The resort admits a maximum of ten (10) day-pass guests per day and does not operate on Tuesdays, so dates may sell out.",
      "A confirmed visit date may be changed up to two (2) times free of charge, provided each change is made at least forty-eight (48) hours before the booked visit. Reschedules requested within 48 hours, or beyond the two free changes, are not permitted online \u2014 please contact reservations.",
      "Day Passes are non-refundable in cash. If you cancel a booked visit, the value paid converts to account credit: cancellations made more than 24 hours before the visit and within the two free reschedules convert at one hundred percent (100%); cancellations made within 24 hours of the visit, or after the two free reschedules have been used, are subject to a twenty-five percent (25%) cancellation charge, with the remaining seventy-five percent (75%) converted to account credit. Account credit is valid for twelve (12) months and may be applied to future purchases at checkout.",
      "All visits are subject to availability and advance booking, and Day Passes do not operate on Tuesdays. Reserve on " +
        RESORT.reservationsPhone +
        " (WhatsApp available).",
    ],
  },
];

/**
 * Full Terms & Conditions for the Golden Jubilee Stay Voucher.
 *
 * This is the complete, authoritative offer document rendered on the web
 * `/terms` page, which has no space constraints. The condensed `VOUCHER_TERMS`
 * above remains the source for the single-page A4 voucher PDF. Keep the two in
 * sync on substantive points (rates, dates, blackout windows, perks, credit
 * rules); the full version simply carries more detail and sub-clauses.
 */
/** Terms printed on vouchers for ticketed events (e.g. the Christmas Eve dinner). */
export const EVENT_TERMS: TermsSection[] = [
  {
    title: "1. Your Booking",
    clauses: [
      "This voucher confirms prepaid seats for the event named on it, on the date shown, at The Seaboards Apartments, Anse La Mouche, catered by Ezzy Foods. Present this voucher (printed or on your phone) on arrival.",
      "The price is per guest, all ages, and is paid in full at booking. Seats are limited and confirmed only once payment clears.",
    ],
  },
  {
    title: "2. What's Included",
    clauses: [
      "The festive set menu and the inclusions listed at booking. Drinks beyond those inclusions are charged separately on the night.",
    ],
  },
  {
    title: "3. Changes",
    clauses: [
      "Seats are for the event date only and cannot be moved to another day online. For any change to your booking, please contact The Seaboards on +248 4413100 or info@theseaboards.com.",
    ],
  },
];

export const VOUCHER_TERMS_FULL: TermsSection[] = [
  {
    title: "1. The Offer",
    clauses: [
      "To mark 50 years of Seychelles Independence, The Seaboards Apartments is releasing a limited allocation of Golden Jubilee Stay Vouchers at specially reduced rates, payable in full or over three (3) monthly instalments.",
      "Each voucher is sold per room, per night, on a Half-Board basis and is fully stackable \u2014 guests may purchase as many nights as they wish, subject to availability and the blackout dates set out in Section 6. The minimum purchase is one (1) night.",
      "Standard Half-Board rates are SCR 3,285 (One-Bedroom, up to 2 adults) and SCR 5,520 (Two-Bedroom, up to 4 persons) per room, per night. The Golden Jubilee Half-Board rates are SCR 2,300 (One-Bedroom) and SCR 3,750 (Two-Bedroom) per room, per night \u2014 a saving of approximately 30\u201332%. All rates are quoted per room, per night, in Seychelles Rupees (SCR).",
    ],
  },
  {
    title: "2. What Is Included",
    clauses: [
      "Half Board for the named adult occupants \u2014 daily breakfast and a two-course dinner at the in-house restaurant.",
      "Children stay free of charge on a shared-room basis with an extra bed provided, where room capacity allows.",
      "A breakfast supplement of SCR 295 per child, per day applies for each child taking breakfast.",
      "Children's dinner is available \u00e0 la carte at separate cost and is not included in the Half Board package.",
      "Beverages are not included unless expressly stated in writing.",
    ],
  },
  {
    title: "3. The Golden Fifty Perk",
    clauses: [
      "The first fifty (50) Jubilee Vouchers sold will receive one (1) complimentary cocktail or mocktail per adult (up to two adults), served with dinner.",
      "The Perk is allocated strictly in order of completed booking and is limited to the first fifty (50) vouchers sold. It applies on one (1) evening of the stay, has no cash value, and is non-transferable.",
    ],
  },
  {
    title: "4. Payment & Voucher Issue",
    clauses: [
      "Guests may pay for their voucher(s) either in full at the time of booking, or over three (3) equal monthly instalments.",
      "Where payment is made in full, the voucher is issued immediately upon receipt of cleared payment.",
      "Under the instalment plan, Instalment 1 is payable at the time of booking and secures the Jubilee price; Instalments 2 and 3 fall due 30 and 60 days after the booking date respectively.",
      "Where payment is made by instalments, the voucher is issued only once the third (final) instalment has cleared in full. No voucher is valid, and no stay may be redeemed, until full payment is received.",
      "Illustrative single-night instalment schedule: One-Bedroom (SCR 2,300) \u2014 SCR 767, SCR 767, SCR 766; Two-Bedroom (SCR 3,750) \u2014 SCR 1,250, SCR 1,250, SCR 1,250. For multi-night vouchers, instalments are calculated as the total basket value divided by three.",
    ],
  },
  {
    title: "5. Missed or Incomplete Payments",
    clauses: [
      "If any instalment is not received by its due date, The Seaboards will attempt to recover the payment by issuing up to three (3) payment reminders over a grace period of fourteen (14) days from the missed due date.",
      "If the outstanding instalment is settled within the grace period, the payment plan continues unaffected and the schedule resumes as normal.",
      "If the plan is not brought up to date by the end of the grace period, the booking is cancelled, no room voucher is issued, and all amounts already paid are converted into non-refundable Ezzy Group Credit.",
      "Ezzy Group Credit may be redeemed against either of two sister services: Ezzy Foods (dining at the Ezzy Foods restaurant), or Ezzy Courier \u201cShop & Ship\u201d (shipping of goods from the United Arab Emirates to Seychelles, ezzycourrier.com).",
      "The credit is equal in value to the total instalments paid, is valid for twelve (12) months from the date of conversion, is non-refundable and non-transferable, and may not be exchanged for cash.",
      "No room amount paid under this offer is refundable in cash under any circumstances. The Jubilee rate is a non-refundable promotional rate.",
    ],
  },
  {
    title: "6. Validity & Blackout Dates",
    clauses: [
      "Vouchers are sold from 27 June 2026 until 30 June 2026, or until the limited Jubilee allocation is exhausted, whichever occurs first.",
      "Issued vouchers are redeemable for stays up to and including 30 June 2027, subject to availability.",
      "Vouchers may not be redeemed for stays falling, in whole or in part, within the blackout periods 15 July 2026 \u2013 31 August 2026 (inclusive) and 20 December 2026 \u2013 15 January 2027 (inclusive). Stays that overlap a blackout period, even partially, are not permitted under this offer.",
    ],
  },
  {
    title: "7. Availability & Booking",
    clauses: [
      "All stays are subject to availability at the time the voucher is redeemed. Purchasing a voucher does not, in itself, guarantee a specific date; guests are encouraged to confirm their stay dates as early as possible.",
      "Vouchers are subject to a minimum of one (1) night and are valid for the apartment type purchased only. A One-Bedroom voucher may not be applied to a Two-Bedroom apartment, or vice versa.",
    ],
  },
  {
    title: "8. Date Changes & Transfers",
    clauses: [
      "Once a voucher is issued, the guest may request a change of redemption dates subject to availability and the blackout dates. The Seaboards will use reasonable efforts to accommodate requested dates but does not guarantee any specific date.",
      "Vouchers are issued to the named purchaser and may not be re-sold. They may be gifted to a third party only with the prior written agreement of The Seaboards.",
    ],
  },
  {
    title: "9. General",
    clauses: [
      "This offer cannot be combined with any other promotion, discount, or corporate rate.",
      "The Seaboards reserves the right to amend or withdraw this offer at any time. Vouchers already issued will be honoured in accordance with these terms.",
      "These Terms & Conditions are governed by the laws of the Republic of Seychelles.",
      "All bookings are handled through The Seaboards' licensed booking entity. For any query relating to this offer, please contact reservations at " +
        RESORT.reservationsPhone +
        " (WhatsApp available).",
    ],
  },
  {
    title: "10. Day Passes",
    clauses: [
      "Day Passes are fixed-price, same-day experiences at The Seaboards, sold as vouchers. They are a separate product from the Golden Jubilee Stay Voucher offer described above; the Golden Fifty perk and the per-room, per-night Half-Board terms do not apply to Day Passes.",
      "Three Day Passes are offered: Day Pass with Room \u2014 SCR 1,950 for a private One-Bedroom apartment for the day (09:00\u201314:30), for two (2) adults, including \u00e0 la carte breakfast, lunch and pool and day-bed access; Day Pass \u2014 Breakfast & Lunch \u2014 SCR 795 per person (09:00\u201316:00), including \u00e0 la carte breakfast, lunch and pool and day-bed access; and Day Pass \u2014 Pool & Lunch \u2014 SCR 550 per person (09:00–16:00), including lunch and pool and day-bed access.",
      "Lunch includes one (1) main course per person. Beverages are not included unless expressly stated in writing. No outside alcohol may be brought onto the premises; this applies to all Day Passes except the Day Pass with Room.",
      "A single Breakfast & Lunch or Pool & Lunch Day Pass covers a maximum of ten (10) guests. The Day Pass with Room covers two (2) adults and may add up to two (2) children. Children aged 2\u201310 years are charged SCR 295 each on the Day Pass with Room and Pool & Lunch passes, and SCR 495 each on the Breakfast & Lunch pass, which includes a kids-menu meal; guests aged 11 years and over are charged at the applicable adult rate.",
      "The Day Pass with Room may be extended until 18:00 for an additional SCR 585 per room, subject to availability.",
      "Day Passes are sold throughout the year with no blackout dates. All visits are subject to availability and advance booking, and Day Passes do not operate on Tuesdays.",
      "Per-person Day Passes (Breakfast & Lunch and Pool & Lunch) may be booked for a specific visit date at the time of purchase, subject to live availability, or purchased undated as a gift and assigned a visit date later from the purchaser's account. The resort admits a maximum of ten (10) day-pass guests per calendar day; once a day is full, no further day-pass visits can be booked for that date.",
      "A confirmed Day Pass visit date may be changed up to two (2) times free of charge, provided each change is made at least forty-eight (48) hours before the booked visit. Date changes requested within forty-eight (48) hours of the visit, or beyond the two (2) free changes, cannot be made online and require contacting reservations.",
      "Day Passes are non-refundable in cash. Where a guest cancels a booked visit, the value paid in is converted to account credit rather than refunded. A cancellation made more than twenty-four (24) hours before the visit, and within the two (2) free reschedules, converts at one hundred percent (100%) of the value paid. A cancellation made within twenty-four (24) hours of the visit, or after the two (2) free reschedules have been used, is subject to a twenty-five percent (25%) cancellation charge, with the remaining seventy-five percent (75%) converted to account credit. On cancellation the underlying booking is cancelled and any issued voucher is voided. Account credit is valid for twelve (12) months from the date of conversion and may be applied towards future purchases at checkout.",
      "Day Pass vouchers are valid for twelve (12) months from the date of issue.",
      "Day Passes may be paid for in full, in which case the voucher is issued immediately once payment has cleared, or over three (3) equal monthly instalments, in which case the voucher is issued only once the final instalment has cleared.",
      "If an instalment is not received by its due date, up to three (3) reminders are sent over a fourteen (14) day grace period. If the balance remains unsettled, the booking is cancelled and all amounts already paid are converted into non-refundable Ezzy Group Credit, valid for twelve (12) months. No amount paid for a Day Pass is refundable in cash.",
      "Reservations are made on " +
        RESORT.reservationsPhone +
        " (WhatsApp available). Day Passes are otherwise governed by these Terms & Conditions and the laws of the Republic of Seychelles.",
    ],
  },
];

/**
 * A single condensed day-pass policy point shown next to the date picker on the
 * storefront and dashboard. These are the *essentials* a guest needs before
 * picking a visit date; they condense the substantive rules in
 * {@link DAY_PASS_TERMS} (Section 5) and must stay in sync with them.
 */
export interface DayPassPolicyPoint {
  /** Short headline, e.g. "Closed Tuesdays". */
  title: string;
  /** One-line explanation in plain prose. */
  detail: string;
}

/**
 * Condensed booking & cancellation policy for day passes, sourced from
 * {@link DAY_PASS_TERMS}. Rendered beside the visit-date calendar on the
 * storefront and in the dashboard assign-date / reschedule flows so guests
 * understand the rules before committing. Keep in sync with DAY_PASS_TERMS.
 */
export const DAY_PASS_POLICY_POINTS: DayPassPolicyPoint[] = [
  {
    title: "Closed on Tuesdays",
    detail: "The resort does not operate day passes on Tuesdays.",
  },
  {
    title: "Up to 10 guests a day",
    detail:
      "A maximum of ten day-pass guests are admitted per day, so popular dates can sell out.",
  },
  {
    title: "Reschedule free, twice",
    detail:
      "Change your visit date up to two times free of charge, each at least 48 hours before the visit.",
  },
  {
    title: "Cancelling within 24 hours",
    detail:
      "Cancel within 24 hours of the visit (or after your two free changes) and 25% is kept; the remaining 75% becomes account credit. No cash refunds.",
  },
  {
    title: "Buy undated as a gift",
    detail:
      "Prefer to decide later? Buy it undated or as a gift and choose your visit date anytime from your account.",
  },
];

/** Final acceptance / confirmation line shown beneath the clauses. */
export const TERMS_ACCEPTANCE =
  "By completing payment (or the first instalment under the payment plan), the guest confirms they have read, understood and accepted these Terms & Conditions.";

/** Plain-language validity summary used where no explicit expiry date exists. */
export const REDEMPTION_WINDOW = "Redeemable for stays until 30 June 2027";

/* ------------------------------------------------------------------ */
/* Half-Board Menu                                                     */
/* ------------------------------------------------------------------ */

/** A single dish on the à la carte / dinner menu. */
export interface MenuItem {
  /** Dish name. */
  name: string;
  /** Short description of ingredients or preparation. */
  description?: string;
  /** Display price, e.g. "SCR 175". Omit for items included in Half Board. */
  price?: string;
  /** True for vegetarian dishes (shown with a "V" marker). */
  veg?: boolean;
  /**
   * Extra charge on top of the package for this dish, e.g. "+ SCR 75".
   * Used on the Day Pass menu where one main course is included.
   */
  supplement?: string;
}

/** A titled group of dishes on the dinner menu. */
export interface MenuSection {
  title: string;
  /** Optional note shown under the section title. */
  note?: string;
  items: MenuItem[];
}

/** A choice group within a breakfast style (e.g. "Eggs Your Way"). */
export interface BreakfastGroup {
  label: string;
  options: string[];
}

/** One named breakfast style (American, Continental, English, German). */
export interface BreakfastStyle {
  title: string;
  groups: BreakfastGroup[];
}

/** Headline shown at the top of the menu page. */
export const MENU_TITLE = "Half Board Menu";

/** Short epigraph printed on the resort's menu. */
export const MENU_EPIGRAPH = {
  quote:
    "Better wait for your food, than the food waiting for you.",
  attribution: "Unknown",
} as const;

/** Plain-language summary of what Half Board and Day Pass include. */
export const MENU_INTRO =
  "Half Board includes daily breakfast and a two-course dinner \u2014 a main course and a dessert \u2014 for the named adult occupants. Beverages are not included unless stated. Prices shown are \u00e0 la carte reference prices for additional or extra orders beyond your package.";

/** Note explaining that the dessert selection changes each day. */
export const DESSERT_NOTE = {
  title: "Dessert",
  text: "A freshly prepared dessert menu is offered on a daily basis \u2014 ask your server for today's selection.",
} as const;

/** Dinner & à la carte menu, grouped by course. */
export const DINNER_SECTIONS: MenuSection[] = [
  {
    title: "From the Land",
    items: [
      {
        name: "Beef Steak",
        description: "steak fries served with pepper sauce",
      },
      {
        name: "Chicken Curry",
        description: "served with rice and chutney",
      },
      {
        name: "Buffalo Wings",
        description: "served with fries and salad",
      },
      {
        name: "Honey Glazed Pork",
        description: "served with fries and salad",
      },
      {
        name: "Vegetable Curry",
        description: "served with rice and chutney",
        veg: true,
      },
    ],
  },
  {
    title: "From the Ocean",
    items: [
      {
        name: "Catch of the Day",
        description:
          "marinated in creole sauce, accompanied by buttered vegetables",
      },
      {
        name: "Fish Trio",
        description: "tuna, job, jack fish, with grilled vegetables",
      },
      {
        name: "Fish Curry",
        description: "served with rice and chutney",
      },
      {
        name: "Prawns Curry",
        description: "served with rice and chutney",
      },
      {
        name: "Mixed Seafood Curry",
        description: "prawns, calamari, mussels, crab stick, eggplant",
      },
      {
        name: "Ocean Basket",
        description: "prawns, calamari, fish, mussels served with fries",
      },
    ],
  },
  {
    title: "Pasta & Burger",
    items: [
      { name: "Meat Tortellini", description: "in pomodoro sauce" },
      {
        name: "Cheesy Ravioli",
        description: "cooked in white cream sauce",
        veg: true,
      },
      {
        name: "Spaghetti Black Mussel",
        description: "onion, cream, white wine & parmigiano",
      },
      {
        name: "Spaghetti Vongole",
        description: "infused with garlic, clams, white wine",
      },
      {
        name: "Tomato Penne",
        description: "penne in tomato sauce",
        veg: true,
      },
      {
        name: "Classic Spaghetti Bolognese",
        description: "spaghetti in bolognese sauce",
      },
      {
        name: "Creamy Pesto Gnocchi",
        description: "gnocchi, cream, pesto",
        veg: true,
      },
      {
        name: "The Seaboards Burger",
        description:
          "beef patty, eggs, bacon, tomato, onions, cheese, served with fries and salad",
      },
    ],
  },
  {
    title: "Wraps & Tacos",
    items: [
      {
        name: "Tacos",
        description: "sizzling spiced pork, tomato salsa, guacamole",
      },
      {
        name: "Vegetable Wrap",
        description: "capsicum, cucumber, lettuce, onions, carrot",
        veg: true,
      },
      {
        name: "Chicken Wrap",
        description: "capsicum, cabbage, lettuce, onion",
      },
      {
        name: "Prawn Wrap",
        description: "capsicum, cabbage, lettuce, onion",
      },
      {
        name: "Tuna Wrap",
        description: "capsicum, cabbage, lettuce, onion",
      },
    ],
  },
];

/** Headline and intro for the dedicated Day Pass menu. */
export const DAY_PASS_MENU_TITLE = "Day Pass Menu";

export const DAY_PASS_MENU_INTRO =
  "Day Pass \u2014 lunch with one choice of main course. Beverages are not included unless stated. Dishes shown with a supplement carry that extra charge on top of your package.";

/** Dessert note on the Day Pass menu. */
export const DAY_PASS_DESSERT_NOTE = {
  title: "Dessert",
  text: "A freshly prepared dessert menu is offered daily \u2014 please ask your server for today's selection.",
} as const;

/** Note about which Day Passes include breakfast (see the Day Pass terms). */
export const DAY_PASS_BREAKFAST_NOTE =
  "Breakfast is included with the Day Pass with Room and the Breakfast & Lunch pass.";

/** Day Pass lunch menu, grouped by course. No prices \u2014 one main is included. */
export const DAY_PASS_SECTIONS: MenuSection[] = [
  {
    title: "From the Land",
    items: [
      {
        name: "Beef Steak",
        description: "steak fries served with pepper sauce",
        supplement: "+ SCR 75",
      },
      { name: "Chicken Curry", description: "served with rice and chutney" },
      { name: "Buffalo Wings", description: "served with fries and salad" },
      { name: "Honey Glazed Pork", description: "served with fries and salad" },
      {
        name: "Vegetable Curry",
        description: "served with rice and chutney",
        veg: true,
      },
    ],
  },
  {
    title: "From the Ocean",
    items: [
      {
        name: "Catch of the Day",
        description:
          "marinated in creole sauce, accompanied by buttered vegetables",
      },
      {
        name: "Fish Trio",
        description: "tuna, job, jack fish, with grilled vegetables",
      },
      { name: "Fish Curry", description: "served with rice and chutney" },
      { name: "Prawns Curry", description: "served with rice and chutney" },
      {
        name: "Mixed Seafood Curry",
        description: "prawns, calamari, mussels, crab stick, eggplant",
      },
      {
        name: "Ocean Basket",
        description: "prawns, calamari, fish, mussels served with fries",
        supplement: "+ SCR 25",
      },
    ],
  },
  {
    title: "Pasta & Burger",
    items: [
      { name: "Meat Tortellini", description: "in pomodoro sauce" },
      {
        name: "Cheesy Ravioli",
        description: "cooked in white cream sauce",
        veg: true,
      },
      {
        name: "Spaghetti Black Mussel",
        description: "onion, cream, white wine & parmigiano",
      },
      {
        name: "Spaghetti Vongole",
        description: "infused with garlic, clams, white wine",
      },
      {
        name: "Tomato Penne",
        description: "penne in tomato sauce",
        veg: true,
      },
      {
        name: "Classic Spaghetti Bolognese",
        description: "spaghetti in bolognese sauce",
      },
      {
        name: "Creamy Pesto Gnocchi",
        description: "gnocchi, cream, pesto",
        veg: true,
      },
      {
        name: "The Seaboards Burger",
        description:
          "beef patty, eggs, bacon, tomato, onions, cheese, served with fries and salad",
      },
    ],
  },
  {
    title: "Wraps & Tacos",
    items: [
      {
        name: "Tacos",
        description: "sizzling spiced pork, tomato salsa, guacamole",
      },
      {
        name: "Vegetable Wrap",
        description: "capsicum, cucumber, lettuce, onions, carrot",
        veg: true,
      },
      {
        name: "Chicken Wrap",
        description: "capsicum, cabbage, lettuce, onion",
      },
      {
        name: "Prawn Wrap",
        description: "capsicum, cabbage, lettuce, onion",
      },
      {
        name: "Tuna Wrap",
        description: "capsicum, cabbage, lettuce, onion",
      },
    ],
  },
  {
    title: "Kids",
    items: [
      { name: "Plain Pasta" },
      { name: "Tomato Penne" },
      { name: "Chicken Fingers or Fish Fingers" },
      { name: "Ham & Cheese Sandwich" },
      { name: "Spaghetti Bolognese" },
      { name: "Cheese Burger" },
      { name: "Chicken Wrap" },
      { name: "Prawn Wrap" },
      { name: "Tuna Wrap" },
    ],
  },
];

/** Breakfast styles guests may choose from each morning. */
export const BREAKFAST_STYLES: BreakfastStyle[] = [
  {
    title: "American Breakfast",
    groups: [
      {
        label: "Eggs Your Way",
        options: [
          "Scrambled Eggs",
          "Omelettes (Plain, Ham & Cheese)",
          "Poached",
          "Fried Eggs (Sunny-side Up, Over Medium, Over Easy, Over Hard)",
        ],
      },
      { label: "American Pancake", options: ["Plain or with Honey"] },
      {
        label: "Sides",
        options: [
          "Hash Browns (2 per order)",
          "Bacon (2 per order) or Chicken Sausage (2 per order)",
        ],
      },
      {
        label: "Coffee & Tea",
        options: ["Coffee, Black Tea, Green Tea (1 per order)"],
      },
    ],
  },
  {
    title: "Continental Breakfast",
    groups: [
      { label: "Juices", options: ["Mix, Apple, Oranges"] },
      {
        label: "Coffee & Tea",
        options: ["Coffee, Black Tea, Green Tea (1 per order)"],
      },
      {
        label: "From the Bakery",
        options: [
          "Toast",
          "Baked Pastries (Croissant, Danish, Pain au Chocolat)",
        ],
      },
      {
        label: "Fruit Platter",
        options: ["Banana, Melon, Pineapple, Oranges (Seasonal)"],
      },
      {
        label: "Assorted Jams & Spreads",
        options: ["Strawberry Jam, Orange Marmalade, Honey, Butter"],
      },
    ],
  },
  {
    title: "English Breakfast",
    groups: [
      {
        label: "Eggs Your Way",
        options: [
          "Scrambled Eggs",
          "Omelettes (Plain, Ham & Cheese)",
          "Fried Eggs (Sunny-side Up, Over Medium, Over Easy, Over Hard)",
        ],
      },
      { label: "From the Bakery", options: ["Toast"] },
      {
        label: "Sides",
        options: [
          "Hash Browns (2 per order)",
          "Bacon (2 per order)",
          "Chicken Sausage (2 per order)",
          "Baked Beans",
          "Grilled Mushroom",
          "Grilled Tomatoes",
        ],
      },
      {
        label: "Coffee & Tea",
        options: ["Coffee, Black Tea, Green Tea (1 per order)"],
      },
    ],
  },
  {
    title: "German Breakfast",
    groups: [
      {
        label: "Eggs Your Way",
        options: [
          "Scrambled Eggs",
          "Omelettes (Plain, Ham & Cheese)",
          "Fried Eggs (Sunny-side Up, Over Medium, Over Easy, Over Hard)",
        ],
      },
      { label: "From the Bakery", options: ["Toast or Bread Rolls"] },
      {
        label: "Sides (choose from)",
        options: [
          "Muesli with dried fruits and Yogurt",
          "Overnight Oats (reserve 24hrs before)",
          "Oatmeal",
        ],
      },
      {
        label: "Assorted Jams & Spreads",
        options: ["Strawberry Jam, Nutella or Honey, Butter"],
      },
      {
        label: "Coffee & Tea",
        options: ["Coffee, Black Tea, Green Tea (1 per order)"],
      },
    ],
  },
];

export * from "./corporateLunch";

// ── Festive menu: Christmas Eve dinner ──────────────────────────────────────

export const FESTIVE_MENU_TITLE = "Christmas Eve Dinner";

export const FESTIVE_MENU_INTRO =
  "Thursday 24 December 2026 \u00b7 SCR 1,250 (or \u20ac82) per guest, all ages, with a bottle of house wine per table (red, white or ros\u00e9). Catered by Ezzy Foods at The Seaboards.";

const dish = (name: string, veg = false): MenuItem => (veg ? { name, veg } : { name });

export const FESTIVE_SECTIONS: MenuSection[] = [
  {
    title: "Welcome Drink",
    items: [dish("Christmas Punch with Rum, Cinnamon and Orange")],
  },
  {
    title: "Amuse-Bouche",
    items: [
      dish("Cajun-Kissed Prawn Wonton"),
      dish("Tuna Sashimi with Tobiko and Black Sesame on Crisp Rice Paper"),
      dish("Golden Tortilla Crisp with Avocado Salsa", true),
      dish("Seared Steak Crostini with Boursin Cheese and Caramelised Onion"),
    ],
  },
  {
    title: "Starters",
    items: [
      dish("Sesame-Seared Tuna on Avocado Salsa, Topped with Tobiko"),
      dish("Teriyaki Beef Maki Roll"),
      dish("Classic Beef Tartare"),
      dish("Garden Leaves with Fresh Orange, Pomegranate and Red Onion in Citrus Dressing", true),
    ],
  },
  {
    title: "Soups",
    items: [
      dish("Velout\u00e9 of Flame-Grilled Pumpkin"),
      dish("Rustic Minestrone"),
      dish("Island Fish Bisque"),
    ],
  },
  {
    title: "Main Course",
    items: [
      dish("Garden Vegetable Wellington", true),
      dish("French Lamb Rack with Lemon and Herbs on Creamy Pomme Pur\u00e9e"),
      dish("Confit of Duck with Orange Sauce and Saut\u00e9ed Vegetables"),
      dish("Pan-Seared Red Snapper and Prawn on Wilted Spinach and Pomme Pur\u00e9e, with Grilled Vegetables"),
    ],
  },
  {
    title: "Dessert",
    items: [
      dish("Vanilla Cr\u00e8me Br\u00fbl\u00e9e"),
      dish("Traditional Christmas Pudding"),
      dish("Coconut Panna Cotta with Passion Fruit Coulis"),
    ],
  },
];


// ── Festive menu: New Year's Eve gala dinner ────────────────────────────────

export const NEW_YEAR_MENU_TITLE = "New Year\u2019s Eve Gala Dinner";

export const NEW_YEAR_MENU_INTRO =
  "Thursday 31 December 2026 from 19:30 \u00b7 SCR 1,750 (or \u20ac115) per guest, all ages. Includes a welcome drink, a glass of wine, beer or cocktail with dinner, and a glass of Mo\u00ebt & Chandon at midnight. Catered by Ezzy Foods at The Seaboards.";

export const NEW_YEAR_SECTIONS: MenuSection[] = [
  {
    title: "Amuse-Bouche",
    items: [
      dish("Salmon Nigiri & Dragon Roll"),
      dish("Caprese Crostini", true),
      dish("Marinated Mussel with Crushed Avocado and Tobiko"),
      dish("Beef Rellena with Crisp Pancetta"),
    ],
  },
  {
    title: "Starter",
    items: [
      dish("Poached Chicken Feuillet\u00e9 with Wild Mushroom and Leek Fondue, Jus de Poulet"),
      dish("Seared Scallops with Miso Butter, Maitake and Shimeji Mushrooms, Cured Egg Yolk"),
      dish("Burrata & Grilled Peach with Vine Tomato and Basil Oil", true),
    ],
  },
  {
    title: "Soup",
    items: [
      dish("Lobster Bisque with Cognac Cream"),
      dish("Roasted Mushroom Velout\u00e9 with Truffle Oil", true),
    ],
  },
  {
    title: "Sushi",
    items: [
      dish("Chef\u2019s Omakase: Three Nigiri from the Day\u2019s Finest Catch"),
      dish("Garden Futomaki with Avocado, Cucumber and Mango", true),
    ],
  },
  {
    title: "Palate Cleanser",
    items: [dish("Champagne & Mango Granita"), dish("Pineapple & Mint Sorbet")],
  },
  {
    title: "Main Course",
    items: [
      dish("Beef Tenderloin with Truffle Pomme Mousseline, Asparagus and Red Wine Teriyaki Jus"),
      dish("Lobster & Three-Cheese Ravioli in a Silky Lobster Bisque Sauce"),
      dish("Slow-Braised Lamb Shank with French Pomme Pur\u00e9e and Buttered Seasonal Vegetables"),
      dish("Mushroom & Truffle Risotto", true),
    ],
  },
  {
    title: "Dessert",
    items: [
      dish("Chocolate Fondant with Vanilla Bean Ice Cream and Fresh Strawberries"),
      dish("Mango & Passion Fruit Pavlova with Passion Fruit Coulis"),
    ],
  },
  {
    title: "At the Stroke of Midnight",
    items: [dish("A Glass of Mo\u00ebt & Chandon, Tropical Fruit Platter, Petit Fours and Matcha Truffles")],
  },
];
