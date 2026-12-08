import { Router, type IRouter } from "express";
import { buildMenuPdf, type MenuKind } from "../lib/menuPdf";

const router: IRouter = Router();

/**
 * Public branded PDF of the Half Board menu (default) or the Day Pass menu
 * (`?type=day-pass`), generated on the fly from the shared voucher-content
 * library so it always matches the web page.
 */
router.get("/menu/pdf", async (req, res) => {
  const kind: MenuKind =
    req.query.type === "day-pass"
      ? "day-pass"
      : req.query.type === "festive"
        ? "festive"
        : req.query.type === "new-year"
          ? "new-year"
          : "half-board";
  const fileName = {
    "half-board": "seaboards-menu",
    "day-pass": "seaboards-day-pass-menu",
    festive: "seaboards-christmas-eve-menu",
    "new-year": "seaboards-new-years-eve-menu",
  }[kind];
  try {
    const pdf = await buildMenuPdf(kind);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}.pdf"`,
    );
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(Buffer.from(pdf));
  } catch (err) {
    req.log.error({ err }, "Failed to build menu PDF");
    return res.status(500).json({ error: "Could not generate the menu PDF." });
  }
});

export default router;
