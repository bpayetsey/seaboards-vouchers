/**
 * Launch perk for the residents' Half Board voucher: the first 100 One-Bedroom
 * Half Board vouchers ordered between 9 and 24 December 2026 get a SCR 500
 * food & beverage credit, used on one day of the stay.
 *
 * Nothing extra is stored: a voucher's place in line is worked out from the
 * order vouchers were issued in (created_at, then id), counting only vouchers
 * that are live or used (pending, active, redeemed). A cancelled voucher frees
 * its place for the next buyer.
 */
import { and, eq, gte, inArray, lt, or, sql } from "drizzle-orm";
import { db, storeOrders, storeVouchers } from "@workspace/db";
import type { CatalogItem } from "./storeCatalog";

export const LAUNCH_PERK = {
  productIds: ["one-bedroom"],
  limit: 100,
  /** Food & beverage credit per qualifying voucher, in SCR. */
  credit: 500,
  since: new Date("2026-12-09T00:00:00+04:00"),
  /** Orders placed from this moment on no longer qualify (end of 24 Dec 2026). */
  until: new Date("2026-12-25T00:00:00+04:00"),
  /** Printed on the voucher and in the voucher email. */
  label: "Includes SCR 500 food & beverage credit",
  /** Shown on the storefront card while places remain. */
  feat: "First 100 vouchers until 24 December: SCR 500 food & beverage credit for your stay",
};

const COUNTED = ["pending", "active", "redeemed"];

function perkScope() {
  return and(
    inArray(storeOrders.productId, LAUNCH_PERK.productIds),
    gte(storeVouchers.createdAt, LAUNCH_PERK.since),
    lt(storeOrders.createdAt, LAUNCH_PERK.until),
    inArray(storeVouchers.status, COUNTED),
  );
}

/** How many perk places are left (0 once the first 100 have gone). */
export async function launchPerkRemaining(): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(storeVouchers)
    .innerJoin(storeOrders, eq(storeOrders.id, storeVouchers.orderId))
    .where(perkScope());
  return Math.max(0, LAUNCH_PERK.limit - (row?.n ?? 0));
}

/** True when this storefront voucher is among the first 100 eligible ones. */
export async function voucherHasLaunchPerk(voucher: {
  id: string;
  createdAt: Date;
  status: string;
  productId: string | null;
}): Promise<boolean> {
  if (!voucher.productId || !LAUNCH_PERK.productIds.includes(voucher.productId)) return false;
  if (voucher.createdAt < LAUNCH_PERK.since) return false;
  if (!COUNTED.includes(voucher.status)) return false;
  const [own] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(storeVouchers)
    .innerJoin(storeOrders, eq(storeOrders.id, storeVouchers.orderId))
    .where(and(perkScope(), eq(storeVouchers.id, voucher.id)));
  if (!own?.n) return false;
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(storeVouchers)
    .innerJoin(storeOrders, eq(storeOrders.id, storeVouchers.orderId))
    .where(
      and(
        perkScope(),
        or(
          lt(storeVouchers.createdAt, voucher.createdAt),
          and(eq(storeVouchers.createdAt, voucher.createdAt), lt(storeVouchers.id, voucher.id)),
        ),
      ),
    );
  return (row?.n ?? 0) < LAUNCH_PERK.limit;
}

/** Storefront catalog with the perk line added while places remain. */
export async function withLaunchPerk(items: CatalogItem[]): Promise<CatalogItem[]> {
  if (Date.now() >= LAUNCH_PERK.until.getTime()) return items;
  let remaining = 0;
  try {
    remaining = await launchPerkRemaining();
  } catch {
    return items;
  }
  if (remaining <= 0) return items;
  return items.map((item) =>
    LAUNCH_PERK.productIds.includes(item.id)
      ? { ...item, feat: [...item.feat, LAUNCH_PERK.feat] }
      : item,
  );
}
