/**
 * Staff report for the residents' One-Bedroom Half Board offer: the sale price
 * plus the SCR 500 food & beverage credit for the first 100 vouchers. Uses the
 * same place-in-line rule as the voucher itself (launchPerk.ts), so the report
 * can never disagree with what is printed on a voucher.
 */
import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { db, storeOrders, storeVouchers } from "@workspace/db";
import { LAUNCH_PERK } from "./launchPerk";
import { LAUNCH_PRICE } from "./launchPrice";
import { getEffectiveCatalog } from "./storeCatalog";

const COUNTED = ["pending", "active", "redeemed"];

export async function getOfferReport() {
  const [catalog] = await Promise.all([getEffectiveCatalog({ includeSale: false })]);
  const product = catalog.find((c) => LAUNCH_PERK.productIds.includes(c.id));
  const regularRate = product?.rate ?? 0;

  const rows = await db
    .select({
      voucherId: storeVouchers.id,
      code: storeVouchers.code,
      voucherStatus: storeVouchers.status,
      voucherCreatedAt: storeVouchers.createdAt,
      orderNumber: storeOrders.orderNumber,
      productName: storeOrders.productName,
      buyerName: storeOrders.buyerName,
      buyerEmail: storeOrders.buyerEmail,
      buyerPhone: storeOrders.buyerPhone,
      totalMinor: storeOrders.totalMinor,
      orderCreatedAt: storeOrders.createdAt,
      instalments: storeOrders.installments,
      paidInstalments: storeOrders.paidInstalments,
      isCash: storeOrders.stripeCustomerId,
    })
    .from(storeVouchers)
    .innerJoin(storeOrders, eq(storeOrders.id, storeVouchers.orderId))
    .where(
      and(
        inArray(storeOrders.productId, LAUNCH_PERK.productIds),
        gte(storeVouchers.createdAt, LAUNCH_PERK.since),
      ),
    )
    .orderBy(asc(storeVouchers.createdAt), asc(storeVouchers.id));

  let place = 0;
  const vouchers = rows.map((r) => {
    const inWindow = r.orderCreatedAt < LAUNCH_PERK.until;
    const counted = COUNTED.includes(r.voucherStatus) && inWindow;
    let hasCredit = false;
    if (counted) {
      place += 1;
      hasCredit = place <= LAUNCH_PERK.limit;
    }
    return {
      order_number: r.orderNumber ?? "",
      code: r.code,
      buyer_name: r.buyerName,
      buyer_email: r.buyerEmail,
      buyer_phone: r.buyerPhone,
      product_name: r.productName,
      total_minor: r.totalMinor,
      status: r.voucherStatus,
      bought_at: r.orderCreatedAt.toISOString(),
      has_credit: hasCredit,
      place: hasCredit ? place : null,
      payment_method: r.isCash === "cash" ? "cash" : "card",
    };
  });

  // Orders not yet turned into a voucher (an instalment plan still being paid).
  const open = await db
    .select()
    .from(storeOrders)
    .where(
      and(
        inArray(storeOrders.productId, LAUNCH_PERK.productIds),
        eq(storeOrders.status, "pending"),
        gte(storeOrders.createdAt, LAUNCH_PERK.since),
      ),
    )
    .orderBy(asc(storeOrders.createdAt));
  const issuedNumbers = new Set(vouchers.map((v) => v.order_number));
  const inProgress = open
    .filter((o) => !o.orderNumber || !issuedNumbers.has(o.orderNumber))
    .map((o) => ({
      order_number: o.orderNumber ?? "",
      buyer_name: o.buyerName,
      buyer_email: o.buyerEmail,
      product_name: o.productName,
      total_minor: o.totalMinor,
      instalments: o.installments,
      paid_instalments: o.paidInstalments,
      started_at: o.createdAt.toISOString(),
    }));

  const withCredit = vouchers.filter((v) => v.has_credit);
  const revenueMinor = vouchers
    .filter((v) => COUNTED.includes(v.status))
    .reduce((n, v) => n + v.total_minor, 0);
  const nights = vouchers.reduce((n, v) => {
    const m = /(\d+)\s+nights?/i.exec(v.product_name);
    return COUNTED.includes(v.status) ? n + (m ? Number(m[1]) : 1) : n;
  }, 0);

  return {
    limit: LAUNCH_PERK.limit,
    sold: withCredit.length,
    remaining: Math.max(0, LAUNCH_PERK.limit - withCredit.length),
    credit_per_voucher: LAUNCH_PERK.credit,
    credit_committed: withCredit.length * LAUNCH_PERK.credit,
    sale_price: LAUNCH_PRICE.rate,
    regular_price: regularRate,
    discount_given:
      Math.max(0, regularRate - LAUNCH_PRICE.rate) * nights,
    nights_sold: nights,
    revenue_minor: revenueMinor,
    offer_starts: LAUNCH_PERK.since.toISOString(),
    offer_ends: LAUNCH_PERK.until.toISOString(),
    vouchers: vouchers.reverse(),
    in_progress: inProgress,
  };
}
