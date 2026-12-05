import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),
  APP_TIMEZONE: z.string().default("Asia/Kolkata"),
  AUTH_SECRET: z.string().min(16).default("dev-only-change-me-please"),
  BOOKING_HOLD_MINUTES: z.coerce.number().int().positive().default(10),
  CRON_SECRET: z.string().optional(),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  OWNER_EMAIL: z.string().email().optional(),
  OWNER_PASSWORD: z.string().optional(),
  STAFF_EMAIL: z.string().email().optional(),
  STAFF_PASSWORD: z.string().optional(),
  CUSTOMER_EMAIL: z.string().email().optional(),
  CUSTOMER_PASSWORD: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_STORAGE_BUCKET: z.string().default("party-venue-media"),
  NEXT_PUBLIC_MAPTILER_API_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().optional(),
  FAST2SMS_API_KEY: z.string().optional(),
  FAST2SMS_WA_PHONE_NUMBER_ID: z.string().optional(),
  FAST2SMS_WA_BOOKING_TEMPLATE_ID: z.string().optional(),
  FAST2SMS_WA_PARTNER_TEMPLATE_ID: z.string().optional(),
  FAST2SMS_WA_OTP_TEMPLATE_ID: z.string().optional(),
  FAST2SMS_DLT_SENDER_ID: z.string().optional(),
  FAST2SMS_DLT_OTP_MESSAGE_ID: z.string().optional(),
  TWO_FACTOR_API_KEY: z.string().optional(),
  TWO_FACTOR_OTP_TEMPLATE: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().optional(),
  SENTRY_DSN: z.string().optional(),
  DEFAULT_CITY_SLUG: z.string().default("vijayawada"),
  PLATFORM_COMMISSION_BPS: z.coerce.number().int().default(1000),
});

export type AppEnv = z.infer<typeof schema>;

let cached: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Invalid environment configuration: ${missing}`);
  }
  cached = parsed.data;
  return cached;
}

export function isProd() {
  return getEnv().NODE_ENV === "production";
}
