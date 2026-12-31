import { Router, type IRouter } from "express";
import { requireStaff } from "../middlewares/requireStaff";
import { getGuestPreorder, savePreorder, listEventPreorders } from "../lib/eventPreorder";
import { alertStaff } from "../lib/staffAlerts";

const router: IRouter = Router();

const CODE_RE = /^[A-Z0-9-]{6,40}$/;

/** Public: the pre-order for one booking, by its voucher code. */
router.get("/event-preorder/:code", async (req, res) => {
  const code = String(req.params.code ?? "").toUpperCase();
  if (!CODE_RE.test(code)) return res.status(404).json({ error: "Booking not found." });
  try {
    const view = await getGuestPreorder(code);
    if (!view) return res.status(404).json({ error: "Booking not found." });
    return res.json(view);
  } catch (err) {
    req.log.error({ err }, "Failed to load pre-order");
    return res.status(500).json({ error: "Could not load your booking." });
  }
});

/** Public: save the pre-order ({ choices: { option: count } }) before the deadline. */
router.put("/event-preorder/:code", async (req, res) => {
  const code = String(req.params.code ?? "").toUpperCase();
  if (!CODE_RE.test(code)) return res.status(404).json({ error: "Booking not found." });
  try {
    const result = await savePreorder(code, req.body?.choices);
    if ("error" in result) {
      const status = result.error === "not_found" ? 404 : 400;
      const message = {
        not_found: "Booking not found.",
        closed: "Pre-orders for this event have closed. Please contact us to make a change.",
        invalid: "Choose one option for every guest.",
        sold_out: "Sorry, there is not enough of one of those dishes left. Please choose another.",
      }[result.error];
      return res.status(status).json({ error: message });
    }
    // Send the team the full order. Best-effort, never delays the guest.
    void alertStaff({
      subject: `Dinner order: ${result.buyer_name.trim()} (${result.guests} guests), ${result.event_name}`,
      headline: "Dinner order",
      lines: result.courses.filter((c) => Object.keys(c.choices).length > 0).map(
        (c) =>
          `${c.label}: ${Object.entries(c.choices)
            .map(([dish, n]) => `${n} x ${dish}`)
            .join("; ")}`,
      ),
    });
    return res.json(await getGuestPreorder(code));
  } catch (err) {
    req.log.error({ err }, "Failed to save pre-order");
    return res.status(500).json({ error: "Could not save your choices. Please try again." });
  }
});

/** Staff: enter a booking's choices for the guest, even after the deadline. */
router.put("/admin/event-preorders/:code", requireStaff, async (req, res) => {
  const code = String(req.params.code ?? "").toUpperCase();
  if (!CODE_RE.test(code)) return res.status(404).json({ error: "Booking not found." });
  try {
    const result = await savePreorder(code, req.body?.choices, { staff: true });
    if ("error" in result) {
      return res.status(result.error === "not_found" ? 404 : 400).json({
        error:
          result.error === "not_found"
            ? "Booking not found."
            : result.error === "sold_out"
              ? "Not enough portions left of one of those dishes."
              : "A course has more dishes than this booking can have.",
      });
    }
    return res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to save pre-order for staff");
    return res.status(500).json({ error: "Could not save the choices." });
  }
});

/** Staff: per-booking choices and kitchen totals for every event. */
router.get("/admin/event-preorders", requireStaff, async (req, res) => {
  try {
    return res.json({ events: await listEventPreorders() });
  } catch (err) {
    req.log.error({ err }, "Failed to list event pre-orders");
    return res.status(500).json({ error: "Could not load pre-orders." });
  }
});

export default router;
