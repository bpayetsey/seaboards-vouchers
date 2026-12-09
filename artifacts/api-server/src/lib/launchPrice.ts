/**
 * Limited-time sale price for the residents' One-Bedroom Half Board voucher:
 * SCR 2,300 per night until the end of 24 December 2026, shown against the
 * regular (staff-set) price struck through.
 *
 * It is applied on top of the staff price overrides while the sale runs, so
 * the storefront and the checkout charge always agree, and it switches itself
 * off afterwards: the regular price from the admin Pricing screen comes back
 * with no one having to remember to change it. The admin Pricing screen keeps
 * showing the regular price, never this one.
 */
export const LAUNCH_PRICE = {
  productId: "one-bedroom",
  rate: 2300,
  /** Sale ends at this moment (start of 25 Dec 2026, resort time). */
  until: new Date("2026-12-25T00:00:00+04:00"),
};

export function launchPriceActive(now: number = Date.now()): boolean {
  return now < LAUNCH_PRICE.until.getTime();
}
