import { getEnv } from "@/lib/env";
import { prisma } from "@/lib/db";
import { logError, logInfo } from "@/lib/logger";

export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  type: string;
  userId?: string | null;
}) {
  const env = getEnv();
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
    logInfo("email_skipped_unconfigured", { type: input.type, to: input.to });
    await prisma.notification.create({
      data: {
        userId: input.userId ?? undefined,
        channel: "EMAIL",
        type: input.type,
        title: input.subject,
        body: "Email skipped: RESEND_API_KEY or RESEND_FROM_EMAIL is not configured.",
        status: "FAILED",
      },
    });
    return { skipped: true as const };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.RESEND_FROM_EMAIL,
      to: [input.to],
      subject: input.subject,
      html: input.html,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    logError("email_send_failed", new Error(text), { type: input.type });
    await prisma.notification.create({
      data: {
        userId: input.userId ?? undefined,
        channel: "EMAIL",
        type: input.type,
        title: input.subject,
        body: "Email provider rejected the message.",
        status: "FAILED",
      },
    });
    return { skipped: false as const, ok: false as const };
  }
  await prisma.notification.create({
    data: {
      userId: input.userId ?? undefined,
      channel: "EMAIL",
      type: input.type,
      title: input.subject,
      body: input.subject,
      status: "SENT",
      sentAt: new Date(),
    },
  });
  return { skipped: false as const, ok: true as const };
}

export function brandedHtml(title: string, paragraphs: string[]) {
  return `<!doctype html><html><body style="margin:0;background:#f6f3ee;font-family:Manrope,Arial,sans-serif;color:#1c1917">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:32px 16px">
  <table width="600" align="center" style="background:#fff;border:1px solid #e7e0d6;border-radius:16px;padding:32px">
  <tr><td>
  <p style="letter-spacing:.18em;text-transform:uppercase;font-size:11px;color:#9a3412;margin:0 0 12px">Party Venue</p>
  <h1 style="font-size:24px;margin:0 0 16px">${title}</h1>
  ${paragraphs.map((p) => `<p style="line-height:1.6;margin:0 0 12px">${p}</p>`).join("")}
  </td></tr></table></td></tr></table></body></html>`;
}
