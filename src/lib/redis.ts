import Redis from "ioredis";
import { getEnv } from "@/lib/env";

const globalForRedis = globalThis as unknown as { redis?: Redis | null };

export function getRedis(): Redis | null {
  if (globalForRedis.redis !== undefined) return globalForRedis.redis;
  const url = getEnv().REDIS_URL;
  if (!url) {
    globalForRedis.redis = null;
    return null;
  }
  globalForRedis.redis = new Redis(url, { maxRetriesPerRequest: 2, lazyConnect: true });
  return globalForRedis.redis;
}
