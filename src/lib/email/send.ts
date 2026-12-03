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
  return `<!doctype html><html><body style="margin:0;background:#FFF9F0;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#1A1A1A">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:32px 16px">
  <table width="600" align="center" style="background:#ffffff;border:1px solid #FFE4C8;border-radius:20px;padding:36px;box-shadow:0 10px 30px rgba(255,106,0,0.08)">
  <tr><td>
  <div style="margin-bottom:20px">
    <span style="display:inline-block;background:#FFF3E0;color:#FF6A00;font-size:11px;font-weight:800;letter-spacing:.15em;text-transform:uppercase;padding:4px 12px;border-radius:20px;border:1px solid #FFD0A8">Happigo · Find It. Book It. Go.</span>
  </div>
  <h1 style="font-size:24px;font-weight:800;color:#1A1A1A;margin:0 0 16px;letter-spacing:-0.02em">${title}</h1>
  ${paragraphs.map((p) => `<p style="line-height:1.65;font-size:14px;color:#4A4A4A;margin:0 0 14px">${p}</p>`).join("")}
  <hr style="border:none;border-top:1px solid #F0EAE1;margin:28px 0 20px" />
  <p style="font-size:11px;color:#94A3B8;margin:0;text-align:center">Vijayawada's Premier Celebration Platform · happigo.india@gmail.com</p>
  </td></tr></table></td></tr></table></body></html>`;
}
