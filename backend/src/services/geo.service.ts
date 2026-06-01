import { pool } from '../db';
import { withCache } from './cache.service';
 
export async function findNearestStations(
  type: string,
  lat: number,
  lng: number,
  radiusMeters = 10000,
  limit = 5
) {
  // Round to 3 decimal places (~100m accuracy) for cache key
  // This means two users within 100m of each other share the same cached result
  const cacheKey = `nearest:${type}:${lat.toFixed(3)}:${lng.toFixed(3)}`;
 
  return withCache(cacheKey, 600, async () => {
    // PostGIS query:
    // ST_MakePoint(lng, lat) — creates a point (note: longitude FIRST)
    // ::geography — converts to geography type for accurate meter distances
    // ST_DWithin — finds all stations within radiusMeters
    // ST_Distance — calculates exact distance for ordering
    const result = await pool.query(
      `SELECT
        id, name, type, phone, address, lat, lng,
        ROUND(
          ST_Distance(
            location,
            ST_MakePoint($1, $2)::geography
          )::numeric, 0
        ) AS distance_meters
       FROM stations
       WHERE type = $3
         AND ST_DWithin(
           location,
           ST_MakePoint($1, $2)::geography,
           $4
         )
       ORDER BY distance_meters ASC
       LIMIT $5`,
      [lng, lat, type, radiusMeters, limit]  // lng FIRST for ST_MakePoint
    );
    return result.rows;
  });
}
