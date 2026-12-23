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
  // The Half Board terms currently printed on new stay vouchers.
  ...RESIDENT_STAY_TERMS_2027,
  {
    title: "6. Bed & Breakfast Vouchers",
    clauses: [
      "Bed & Breakfast Stay Vouchers include daily breakfast only; dinner is not included. The booking, validity, blackout and payment terms above apply to them in the same way.",
    ],
  },
  {
    title: "7. Earlier Purchases",
    clauses: [
      "A voucher keeps the terms it was sold under, as printed on it. The 15 July \u2013 31 August 2027 blackout does not apply to vouchers ordered before 23 December 2026, and Golden Jubilee Stay Vouchers remain subject to the Golden Jubilee terms printed on them.",
    ],
  },
  {
    title: "8. Day Passes",
    clauses: [
      "Day Passes are same-day experiences sold as vouchers, separate from Stay Vouchers. The stay blackout dates above do not apply to them. Prices, hours, inclusions and child rates are those shown at the time of purchase.",
      "A single Breakfast & Lunch or Pool & Lunch pass covers a maximum of ten (10) guests. The Day Pass with Room covers two (2) adults and may add up to two (2) children. Lunch includes one main course per person, and beverages are not included unless stated in writing. No outside alcohol may be brought onto the premises, except by guests of the Day Pass with Room.",
      "Day Passes do not operate on Tuesdays. All visits are subject to availability and advance booking, with a maximum of ten (10) day-pass guests per day. Vouchers are valid for twelve (12) months from the date of issue.",
      "A confirmed visit date may be changed up to two (2) times free of charge, at least forty-eight (48) hours before the visit. Later or further changes require contacting reservations.",
      "Day Passes are non-refundable in cash. A cancellation made more than 24 hours before the visit and within the two free changes converts 100% of the value paid to account credit; a later cancellation converts 75%. Account credit is valid for twelve (12) months.",
      "Day Passes may be paid in full or over three (3) monthly instalments, with the voucher issued once fully paid. An unpaid instalment is handled as set out in Section 4.",
      "Reservations: " + RESORT.reservationsPhone + " (WhatsApp available). These terms are governed by the laws of the Republic of Seychelles.",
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
