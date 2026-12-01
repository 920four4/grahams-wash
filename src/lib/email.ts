import { quoteServices, site } from "@/lib/site";

export const SERVICE_LABELS: Record<string, string> = Object.fromEntries(
  quoteServices.map((item) => [item.value, item.label]),
);

export const CONTACT_METHOD_LABELS: Record<string, string> = {
  text: "Text",
  call: "Call",
  email: "Email",
};

export type Lead = {
  name: string;
  phone: string;
  email: string;
  city: string;
  service: string;
  preferredContact: string;
  message: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function serviceLabel(slug: string) {
  const key = slug.trim();
  return SERVICE_LABELS[key] || SERVICE_LABELS[key.toLowerCase()] || key;
}

function contactMethodLabel(method: string) {
  return CONTACT_METHOD_LABELS[method] || method;
}

const logoUrl = `${site.url}/apple-touch-icon.png`;

function wrapHtml(inner: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#111111;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;">
      <tr>
        <td align="center" style="padding:32px 24px;">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;">
            <tr>
              <td style="padding:0 0 28px 0;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="vertical-align:middle;padding:0 10px 0 0;">
                      <a href="${site.url}" style="text-decoration:none;">
                        <img src="${logoUrl}" width="40" height="40" alt="Graham's Wash" border="0" style="display:block;width:40px;height:40px;border:0;border-radius:8px;" />
                      </a>
                    </td>
                    <td style="vertical-align:middle;">
                      <a href="${site.url}" style="font-size:16px;font-weight:700;color:#0177ff;text-decoration:none;">Graham's Wash</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td>${inner}</td>
            </tr>
            <tr>
              <td style="padding:36px 0 0 0;border-top:1px solid #eeeeee;font-size:13px;line-height:1.6;color:#666666;">
                Graham's Wash · Rocklin, CA<br/>
                <a href="${site.url}/contact" style="color:#111111;text-decoration:none;">${site.url.replace("https://", "")}/contact</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function grahamLeadEmail(lead: Lead) {
  const service = serviceLabel(lead.service);
  const method = contactMethodLabel(lead.preferredContact);
  const subject = `New quote request: ${service} — ${lead.name} (${lead.city})`;
  const rows = [
    ["Name", lead.name],
    ["Phone", lead.phone],
    ["Email", lead.email || "—"],
    ["City", lead.city],
    ["Service", service],
    ["Preferred contact", method],
  ];

  const text = [
    "New quote request from the website.",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Message:",
    lead.message || "—",
  ].join("\n");

  const htmlRows = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 0;width:150px;font-size:14px;color:#666666;">${escapeHtml(k)}</td><td style="padding:6px 0;font-size:14px;color:#111111;">${escapeHtml(v)}</td></tr>`,
    )
    .join("");

  const html = wrapHtml(
    `<p style="margin:0 0 8px;font-size:20px;line-height:1.3;font-weight:600;">New quote request</p>
     <p style="margin:0 0 4px;font-size:13px;color:#666666;">Service</p>
     <p style="margin:0 0 16px;font-size:18px;line-height:1.4;font-weight:700;color:#111111;">${escapeHtml(service)}</p>
     <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#444444;">Reply by ${escapeHtml(method.toLowerCase())}.</p>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${htmlRows}</table>
     <p style="margin:20px 0 4px;font-size:13px;color:#666666;">Message</p>
     <p style="margin:0;font-size:15px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(lead.message || "—")}</p>`,
  );

  return { subject, text, html };
}

type NextStepCopy = {
  /** Used in "Thanks so much for reaching out about ___". */
  about: string;
  /** Used in "an approximate date or week you'd like ___". */
  timing: string;
  /** Used in "attach a few photos of ___". `null` skips the photo ask. */
  photos: string | null;
  /** Used in the subject: "Next step for your ___ estimate". */
  subject: string;
};

const NEXT_STEP_COPY: Record<string, NextStepCopy> = {
  "pressure-washing": {
    about: "pressure washing",
    timing: "to have it done",
    photos: "the areas you'd like cleaned, like your driveway, patio, or siding",
    subject: "pressure washing",
  },
  "solar-panel-cleaning": {
    about: "solar panel cleaning",
    timing: "your panels cleaned",
    photos: "your solar panels",
    subject: "solar panel cleaning",
  },
  "trash-bin-cleaning": {
    about: "garbage bin cleaning",
    timing: "your first bin cleaning",
    photos: null,
    subject: "bin cleaning",
  },
  "permanent-christmas-lights": {
    about: "permanent Christmas lights",
    timing: "your lights installed",
    photos: "your house showing where you'd like the lights",
    subject: "permanent lights",
  },
  birdproofing: {
    about: "birdproofing",
    timing: "to have it done",
    photos: "the spots where birds are getting in, like under your solar panels or along the roofline",
    subject: "birdproofing",
  },
};

const GENERIC_NEXT_STEP: NextStepCopy = {
  about: "your project",
  timing: "to have the work done",
  photos: "the areas you'd like help with",
  subject: "",
};

export function nextStepCopy(slug: string): NextStepCopy {
  const key = slug.trim().toLowerCase();
  return NEXT_STEP_COPY[key] || GENERIC_NEXT_STEP;
}

const HONORIFICS = new Set(["mr", "mrs", "ms", "miss", "mx", "dr"]);

/**
 * The form has one "Name" field. Greet by the first word, skipping a title
 * like "Mr." Returns "" when there is nothing usable, so callers can fall back
 * to "Hi there".
 */
export function firstName(fullName: string) {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  const word = words.find((w) => !HONORIFICS.has(w.replace(/\.$/, "").toLowerCase())) || "";
  if (!/\p{L}/u.test(word)) return "";
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function customerConfirmationEmail(lead: Lead) {
  const service = serviceLabel(lead.service);
  const copy = nextStepCopy(lead.service);
  const first = firstName(lead.name);
  const greeting = first ? `Hi ${first},` : "Hi there,";
  const subject = copy.subject
    ? `Next step for your ${copy.subject} estimate`
    : "Next step for your estimate";

  const intro = `Thanks so much for reaching out about ${copy.about}! I'm looking forward to helping you out.`;
  const ask =
    "To get things moving, if you have a moment, just reply to this email with these two things:";
  const askItems = ["Your address", `An approximate date or week you'd like ${copy.timing}`];
  const photoLine = copy.photos
    ? `If you'd like, you can also attach a few photos of ${copy.photos}. That's completely optional, but it helps me get a good idea of the project so I can give you an accurate estimate.`
    : "";
  const scheduleLine =
    "If you have a specific date or week in mind, I'll do my best to accommodate it. It also helps me plan my projects ahead of time.";
  const how = { text: " by text", call: " with a call", email: " by email" }[lead.preferredContact] || "";
  const followUp = `Either way, I'll be in touch${how} soon.`;

  const text = [
    greeting,
    "",
    intro,
    "",
    ask,
    "",
    ...askItems.map((item, i) => `${i + 1}. ${item}`),
    "",
    ...(photoLine ? [photoLine, ""] : []),
    scheduleLine,
    "",
    followUp,
    "",
    "Thanks,",
    "Graham",
    "Graham's Wash",
    "",
    "---",
    "What you sent:",
    `Service: ${service}`,
    `City: ${lead.city}`,
    ...(lead.message ? [`Your note: ${lead.message}`] : []),
  ].join("\n");

  const p = 'style="margin:0 0 16px;font-size:15px;line-height:1.6;"';
  const html = wrapHtml(
    `<p ${p}>${escapeHtml(greeting)}</p>
     <p ${p}>${escapeHtml(intro)}</p>
     <p style="margin:0 0 8px;font-size:15px;line-height:1.6;">${escapeHtml(ask)}</p>
     <ol style="margin:0 0 16px;padding-left:22px;font-size:15px;line-height:1.6;font-weight:700;color:#111111;">
       ${askItems.map((item) => `<li style="margin:0 0 4px;">${escapeHtml(item)}</li>`).join("")}
     </ol>
     ${photoLine ? `<p ${p}>${escapeHtml(photoLine)}</p>` : ""}
     <p ${p}>${escapeHtml(scheduleLine)}</p>
     <p ${p}>${escapeHtml(followUp)}</p>
     <p style="margin:0 0 28px;font-size:15px;line-height:1.6;">Thanks,<br/>Graham<br/>Graham's Wash</p>
     <div style="padding:16px;background:#f6f8fb;border-radius:8px;">
       <p style="margin:0 0 10px;font-size:13px;color:#666666;">What you sent</p>
       <p style="margin:0 0 4px;font-size:14px;line-height:1.5;"><span style="color:#666666;">Service:</span> ${escapeHtml(service)}</p>
       <p style="margin:0;font-size:14px;line-height:1.5;"><span style="color:#666666;">City:</span> ${escapeHtml(lead.city)}</p>
       ${
         lead.message
           ? `<p style="margin:10px 0 0;font-size:14px;line-height:1.5;white-space:pre-wrap;"><span style="color:#666666;">Your note:</span> ${escapeHtml(lead.message)}</p>`
           : ""
       }
     </div>`,
  );

  return { subject, text, html };
}

/**
 * Graham's inbox comes only from `CONTACT_TO` (set in Vercel). The address is
 * not in the code, so it can never end up on a page.
 */
export function resolveOpsRecipients() {
  return parseRecipients(process.env.CONTACT_TO);
}

export function opsInbox(): string | undefined {
  return resolveOpsRecipients()[0];
}

/**
 * Send one message through Resend.
 * `{ ok: false }` means it was not sent: missing `RESEND_API_KEY`, `RESEND_FROM`,
 * or a recipient (`skipped`), or the API rejected the request. Callers must not
 * report that as success.
 */
export async function sendResendEmail(payload: {
  to: string[];
  bcc?: string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false as const, skipped: true as const, error: "RESEND_API_KEY is not set" };
  }

  const from = (process.env.RESEND_FROM || "").trim();
  if (!from) {
    return { ok: false as const, skipped: true as const, error: "RESEND_FROM is not set" };
  }
  const to = payload.to;
  if (!to.length) {
    return { ok: false as const, skipped: true as const, error: "No recipient (is CONTACT_TO set?)" };
  }
  const toSet = new Set(to.map((addr) => addr.toLowerCase()));
  const bcc = (payload.bcc || []).filter((addr) => !toSet.has(addr.toLowerCase()));
  const replyTo = payload.replyTo || undefined;
  const timeoutMs = resendTimeoutMs();
  let res: Response;
  try {
    res = await fetchWithTimeout(timeoutMs, (signal) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to,
          bcc: bcc.length ? bcc : undefined,
          reply_to: replyTo,
          subject: payload.subject,
          text: payload.text,
          html: payload.html,
        }),
        signal,
      }),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Resend request failed";
    return { ok: false as const, skipped: false as const, error: message };
  }

  if (!res.ok) {
    const error = await res.text();
    return { ok: false as const, skipped: false as const, error };
  }

  return { ok: true as const, skipped: false as const };
}

const DEFAULT_RESEND_TIMEOUT_MS = 10_000;

function resendTimeoutMs() {
  const raw = Number(process.env.RESEND_TIMEOUT_MS);
  if (Number.isFinite(raw) && raw > 0) return raw;
  return DEFAULT_RESEND_TIMEOUT_MS;
}

function fetchWithTimeout(timeoutMs: number, run: (signal: AbortSignal) => Promise<Response>) {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new DOMException(`Resend request timed out after ${timeoutMs}ms`, "TimeoutError"));
  }, timeoutMs);
  return run(controller.signal).finally(() => clearTimeout(timer));
}

export function parseRecipients(value: string | undefined, fallback = "") {
  return (value || fallback)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
