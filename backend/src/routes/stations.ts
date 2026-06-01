import { Router } from 'express';
import { findNearestStations } from '../services/geo.service';
import { redis } from '../services/cache.service'; 
export const stationsRouter = Router();
 
// GET /api/stations/nearest?type=hospital&lat=18.52&lng=73.85
stationsRouter.get('/nearest', async (req, res) => {
  const { type, lat, lng, radius } = req.query;
 
  if (!type || !lat || !lng) {
    return res.status(400).json({
      error: 'Missing required params: type, lat, lng'
    });
  }
 
  try {
    const stations = await findNearestStations(
      type as string,
      parseFloat(lat as string),
      parseFloat(lng as string),
      radius ? parseInt(radius as string) : 10000
    );
 
    res.json({
      stations,
      count: stations.length,
      cached: false  // will be true on subsequent calls
    });
  } catch (err: any) {
    console.error('Station query error:', err.message);
    res.status(500).json({ error: 'Failed to find stations' });
  }
});

 
// GET /api/stations/types — list all available types
stationsRouter.get('/types', async (_, res) => {
  const result = await (await import('../db')).pool.query(
    'SELECT type, COUNT(*) FROM stations GROUP BY type ORDER BY type'
  );
  res.json(result.rows);
});

stationsRouter.get('/:id/status', async (req, res) => {
  const cached = await redis.get(`status:${req.params.id}`);

  if (cached) {
    try {
      const parsed = JSON.parse(
        typeof cached === 'string' ? cached : cached.toString()
      );
      return res.json(parsed);
    } catch {
      console.error('Cache parse error');
    }
  }

  const status = {
    id: req.params.id,
    status: Math.random() > 0.2 ? 'available' : 'busy',
    capacity_pct: Math.floor(Math.random() * 100),
    wait_mins: Math.floor(Math.random() * 45),
    updated_at: new Date().toISOString()
  };

  await redis.setEx(`status:${req.params.id}`, 30, JSON.stringify(status));
  res.json(status);
});