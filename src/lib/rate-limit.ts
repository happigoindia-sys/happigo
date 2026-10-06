import { getRedis } from "@/lib/redis";

type Bucket = { count: number; resetAt: number };
const memory = new Map<string, Bucket>();

export async function rateLimit(key: string, limit: number, windowMs: number) {
  const redis = getRedis();
  if (redis) {
    const k = `rl:${key}`;
    const n = await redis.incr(k);
    if (n === 1) await redis.pexpire(k, windowMs);
    return n <= limit;
  }
  const now = Date.now();
  const current = memory.get(key);
  if (!current || current.resetAt < now) {
    memory.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  current.count += 1;
  return current.count <= limit;
}
