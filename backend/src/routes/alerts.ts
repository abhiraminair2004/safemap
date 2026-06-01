import { Router } from 'express';
import { pool } from '../db';
import { findNearestStations } from '../services/geo.service';
import { alertQueue } from '../services/queue.service';
 
export const alertRouter = Router();
 
// POST /api/alerts — trigger SOS
alertRouter.post('/', async (req, res) => {
  const { type, lat, lng, userId, contactPhone, userName } = req.body;
 
  if (!type || lat === undefined || lng === undefined) {
    return res.status(400).json({ error: 'type, lat, lng are required' });
  }
 
  try {
    // STEP 1: Find nearest station (PostGIS — fast, cached)
    const stations = await findNearestStations(type, lat, lng);
    const nearest = stations[0] || null;
 
    // STEP 2: Save alert to database
    const alertResult = await pool.query(
      `INSERT INTO alerts (user_id, type, latitude, longitude)
       VALUES ($1, $2, $3, $4) RETURNING id, created_at`,
      [userId || null, type, lat, lng]
    );
    const alertId = alertResult.rows[0].id;
 
    // STEP 3: Queue SMS job (async — does NOT block the API response)
    await alertQueue.add('send-notifications', {
      emergencyType: type,
      lat, lng,
      contactPhone: contactPhone || process.env.TEST_PHONE || null,
      userName: userName || 'SafeMap User',
      alertId
    });
 
    // STEP 4: Respond immediately (< 200ms total)
    res.json({
      alertId,
      nearest,
      message: 'SOS activated. Notifications queued.',
      timestamp: alertResult.rows[0].created_at
    });
 
  } catch (err: any) {
    console.error('Alert error:', err.message);
    res.status(500).json({ error: 'SOS failed' });
  }
});
 
// GET /api/alerts/:id — check alert status
alertRouter.get('/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM alerts WHERE id=$1', [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(result.rows[0]);
});

