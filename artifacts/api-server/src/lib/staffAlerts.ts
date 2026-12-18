/**
 * Staff alerts: tells the team when a client buys something on the voucher
 * system (voucher, day pass, event seat, group order).
 *
 * Email goes to STAFF_ALERT_EMAILS, or STAFF_EMAILS when that is not set.
 *
 * WhatsApp goes to the numbers in STAFF_ALERT_WHATSAPP (comma separated,
 * international format). Meta only lets a business start a conversation with a
 * pre-approved template, so set STAFF_ALERT_WHATSAPP_TEMPLATE to the name of an
 * approved template whose body has one or more {{n}} variables; the first is
 * filled with the alert text. Without a template the alert is sent as a plain
 * message, which WhatsApp only delivers to a person who has messaged the
 * business number in the last 24 hours.
 *
 * Every function here is best-effort: it never throws and is never awaited on
 * a payment path, so an alert problem can never affect a customer's purchase.
 */
import { RESORT } from "@workspace/voucher-content";
import { logger } from "./logger";
import { sendEmail } from "./sendgridClient";
import {
  fetchApprovedTemplates,
  isWhatsappConfigured,
  sendTemplateMessage,
  sendTextMessage,
} from "./whatsappClient";
import { normalizePhone } from "./phone";

const list = (raw: string | undefined): string[] =>
  (raw ?? "")
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const money = (minor: number, currency: string): string =>
  `${currency.toUpperCase()} ${(minor / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export interface StaffAlert {
  /** Email subject and WhatsApp headline. */
  subject: string;
  /** Very short label for WhatsApp templates that have a heading slot, e.g. "New purchase". */
  headline?: string;
  /** One fact per line, e.g. "Buyer: Jane Doe". */
  lines: string[];
}

function emailRecipients(): string[] {
  return list(process.env.STAFF_ALERT_EMAILS || process.env.STAFF_EMAILS);
}

async function whatsappAlert(alert: StaffAlert, text: string): Promise<void> {
  const numbers = list(process.env.STAFF_ALERT_WHATSAPP);
  if (numbers.length === 0 || !isWhatsappConfigured()) return;

  const templateName = process.env.STAFF_ALERT_WHATSAPP_TEMPLATE?.trim();
  let template: Awaited<ReturnType<typeof fetchApprovedTemplates>>[number] | undefined;
  if (templateName) {
    try {
      template = (await fetchApprovedTemplates()).find((t) => t.name === templateName);
      if (!template) logger.warn({ templateName }, "Staff alert WhatsApp template is not approved");
    } catch (err) {
      logger.warn({ err }, "Could not load WhatsApp templates for the staff alert");
    }
  }

  for (const raw of numbers) {
    const n = normalizePhone(raw, "SC");
    if (!n.ok) {
      logger.warn({ number: raw }, "Staff alert WhatsApp number is not valid");
      continue;
    }
    // Template variables cannot contain line breaks, so flatten the text.
    const flat = text.replace(/\s*\n+\s*/g, " | ").slice(0, 900);
    const details = [alert.subject, ...alert.lines].join(" | ").slice(0, 900);
    const variablesFor = (count: number): string[] => {
      // Three slots (e.g. "Mail alert: {{1}} from {{2}} {{3}}"): label, source, details.
      if (count >= 3) return [alert.headline ?? "New purchase", "the voucher system", details, ...Array(count - 3).fill("-")];
      if (count === 2) return [alert.headline ?? "New purchase", details];
      return Array.from({ length: count }, () => flat);
    };
    const result = template
      ? await sendTemplateMessage({
          to: n.e164,
          templateName: template.name,
          languageCode: template.language,
          variables: variablesFor(template.variableCount),
        })
      : await sendTextMessage({ to: n.e164, body: text });
    if (!result.ok) {
      logger.warn({ to: n.e164, error: result.error }, "Staff alert WhatsApp failed");
    }
  }
}

/** Sends the alert by email and WhatsApp. Never throws. */
export async function alertStaff(alert: StaffAlert): Promise<void> {
  try {
    const text = [alert.subject, "", ...alert.lines].join("\n");
    const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#F8F6F1;font-family:Arial,sans-serif;color:#1F2A44;">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E4E0D8;border-radius:12px;padding:24px;">
    <h1 style="margin:0 0 16px;font-size:20px;">${esc(alert.subject)}</h1>
    ${alert.lines.map((l) => `<p style="margin:4px 0;font-size:15px;">${esc(l)}</p>`).join("")}
    <p style="margin:20px 0 0;font-size:12px;color:#6b6b6b;">${esc(RESORT.name)} voucher system. See it in the admin under Orders &amp; Payments.</p>
  </div></body></html>`;

    const jobs: Promise<unknown>[] = emailRecipients().map((to) =>
      sendEmail({ to, subject: alert.subject, text, html }).catch((err) =>
        logger.warn({ err, to }, "Staff alert email failed"),
      ),
    );
    jobs.push(whatsappAlert(alert, text).catch((err) => logger.warn({ err }, "Staff alert WhatsApp errored")));
    await Promise.all(jobs);
  } catch (err) {
    logger.warn({ err }, "Staff alert errored");
  }
}
