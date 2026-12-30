import { Redis } from "@upstash/redis";

export type CacheBackend = "upstash-redis" | "memory-lru";

interface MemoryCacheEntry {
  value: unknown;
  expiresAt: number;
}

interface MemoryRateBucket {
  count: number;
  resetAt: number;
}

const MAX_MEMORY_ENTRIES = 250;

declare global {
  var __shomonnoyRedis: Redis | null | undefined;
  var __shomonnoyMemoryCache: Map<string, MemoryCacheEntry> | undefined;
  var __shomonnoyRateBuckets: Map<string, MemoryRateBucket> | undefined;
}

function getMemoryCache(): Map<string, MemoryCacheEntry> {
  if (!globalThis.__shomonnoyMemoryCache) {
    globalThis.__shomonnoyMemoryCache = new Map();
  }
  return globalThis.__shomonnoyMemoryCache;
}

function getRateBuckets(): Map<string, MemoryRateBucket> {
  if (!globalThis.__shomonnoyRateBuckets) {
    globalThis.__shomonnoyRateBuckets = new Map();
  }
  return globalThis.__shomonnoyRateBuckets;
}

function getRedisClient(): Redis | null {
  if (globalThis.__shomonnoyRedis !== undefined) {
    return globalThis.__shomonnoyRedis;
  }

  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (url && token) {
    globalThis.__shomonnoyRedis = new Redis({ url, token });
  } else {
    globalThis.__shomonnoyRedis = null;
  }
  return globalThis.__shomonnoyRedis;
}

export function getCacheBackendName(): CacheBackend {
  return getRedisClient() ? "upstash-redis" : "memory-lru";
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const val = await redis.get<T>(key);
      return val ?? null;
    } catch {
      // Fail-open to L1 memory cache
    }
  }

  const store = getMemoryCache();
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return null;
  }
  // LRU refresh
  store.delete(key);
  store.set(key, entry);
  return entry.value as T;
}

export async function cacheSet<T>(
  key: string,
  value: T,
  ttlSeconds = 30
): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.set(key, value, { ex: ttlSeconds });
    } catch {
      // Continue into L1 fallback
    }
  }

  const store = getMemoryCache();
  if (store.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) store.delete(oldestKey);
  }
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

export async function cacheDeleteKeys(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.del(...keys);
    } catch {
      // Ignore transient Redis error
    }
  }
  const store = getMemoryCache();
  for (const k of keys) {
    store.delete(k);
  }
}

export async function cacheInvalidateByPrefix(prefix: string): Promise<void> {
  const store = getMemoryCache();
  for (const key of Array.from(store.keys())) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }

  const redis = getRedisClient();
  if (redis) {
    try {
      const matched = await redis.keys(`${prefix}*`);
      if (matched.length > 0) {
        await redis.del(...matched);
      }
    } catch {
      // Fail-open
    }
  }
}

export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<{ value: T; status: "HIT" | "MISS"; backend: CacheBackend }> {
  const backend = getCacheBackendName();
  const cached = await cacheGet<T>(key);
  if (cached !== null) {
    return { value: cached, status: "HIT", backend };
  }

  const fresh = await fetcher();
  await cacheSet(key, fresh, ttlSeconds);
  return { value: fresh, status: "MISS", backend };
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  backend: CacheBackend;
}

/**
 * Distributed fixed/sliding-window rate limiter backed by Upstash Redis when configured,
 * with seamless in-memory fallback for zero-config local & test execution.
 */
export async function distributedRateLimit(
  identifier: string,
  limit = 60,
  windowSeconds = 60
): Promise<RateLimitResult> {
  const redis = getRedisClient();
  const windowKey = `rl:${identifier}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
  const resetAt =
    (Math.floor(Date.now() / (windowSeconds * 1000)) + 1) * windowSeconds * 1000;

  if (redis) {
    try {
      const count = await redis.incr(windowKey);
      if (count === 1) {
        await redis.expire(windowKey, windowSeconds + 2);
      }
      return {
        allowed: count <= limit,
        limit,
        remaining: Math.max(0, limit - count),
        resetAt,
        backend: "upstash-redis",
      };
    } catch {
      // Fall back to memory limiter cleanly
    }
  }

  const buckets = getRateBuckets();
  const now = Date.now();
  const existing = buckets.get(identifier);

  if (!existing || existing.resetAt <= now) {
    const nextReset = now + windowSeconds * 1000;
    buckets.set(identifier, { count: 1, resetAt: nextReset });
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - 1),
      resetAt: nextReset,
      backend: "memory-lru",
    };
  }

  existing.count += 1;
  return {
    allowed: existing.count <= limit,
    limit,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
    backend: "memory-lru",
  };
}

export function buildRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const retryAfterSec = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.floor(result.resetAt / 1000)),
    "X-RateLimit-Backend": result.backend,
    ...(result.allowed ? {} : { "Retry-After": String(retryAfterSec) }),
  };
}

export const CACHE_KEYS = {
  OVERVIEW: "shomonnoy:overview:v1",
  MATCH_PREFIX: "shomonnoy:match:",
} as const;
