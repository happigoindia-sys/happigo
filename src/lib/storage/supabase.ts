import { createClient } from "@supabase/supabase-js";
import { getEnv } from "@/lib/env";
import { AppError, ErrorCode } from "@/lib/errors";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 8 * 1024 * 1024;

export function storageConfigured() {
  const env = getEnv();
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

function admin() {
  const env = getEnv();
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new AppError(ErrorCode.INVALID_REQUEST, 503);
  }
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

export async function uploadMedia(path: string, file: File) {
  if (!ALLOWED.has(file.type)) throw new AppError(ErrorCode.INVALID_REQUEST, 400);
  if (file.size > MAX_BYTES) throw new AppError(ErrorCode.INVALID_REQUEST, 400);
  const env = getEnv();
  const buf = Buffer.from(await file.arrayBuffer());
  const { error } = await admin().storage.from(env.SUPABASE_STORAGE_BUCKET).upload(path, buf, {
    contentType: file.type,
    upsert: true,
  });
  if (error) throw new AppError(ErrorCode.INVALID_REQUEST, 500);
  const { data } = admin().storage.from(env.SUPABASE_STORAGE_BUCKET).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function deleteMedia(path: string) {
  const env = getEnv();
  await admin().storage.from(env.SUPABASE_STORAGE_BUCKET).remove([path]);
}
