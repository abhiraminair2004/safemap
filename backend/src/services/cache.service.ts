import { createClient } from 'redis';
 
export const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});
 
redis.on('error', (err) => console.error('Redis error:', err.message));
redis.on('connect', () => console.log('Redis connected'));
 
export async function connectRedis() {
  await redis.connect();
}
 
// Generic cache helper: check cache first, fetch from DB if miss, store result
export async function withCache<T>(
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>
): Promise<T> {
  try {
    const cached = await redis.get(key);
    if (cached) {
      console.log(`Cache HIT: ${key}`);
      return JSON.parse(cached.toString()) as T;
    }
  } catch (e) { /* cache unavailable, proceed to DB */ }
 
  console.log(`Cache MISS: ${key} — querying database`);
  const result = await fetchFn();
 
  try {
    await redis.setEx(key, ttlSeconds, JSON.stringify(result));
  } catch (e) { /* cache store failed, result still valid */ }
 
  return result;
}
