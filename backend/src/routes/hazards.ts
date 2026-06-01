import { Router } from 'express';
import { pool } from '../db';
export const hazardsRouter = Router();
 
// GET /api/hazards/nearby?lat=X&lng=Y
hazardsRouter.get('/nearby', async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat,lng required' });
  const r = await pool.query(
    `SELECT id, type, description, lat, lng, upvotes, created_at,
      ROUND(ST_Distance(location, ST_MakePoint($1,$2)::geography)::numeric, 0) AS distance_meters
     FROM hazards
     WHERE expires_at > NOW()
     AND ST_DWithin(location, ST_MakePoint($1,$2)::geography, 5000)
     ORDER BY distance_meters ASC LIMIT 50`,
    [parseFloat(lng as string), parseFloat(lat as string)]
  );
  res.json(r.rows);
});
 
// POST /api/hazards — report new hazard
hazardsRouter.post('/', async (req, res) => {
  const { type, description, lat, lng } = req.body;
  if (!type || lat === undefined || lng === undefined)
    return res.status(400).json({ error: 'type, lat, lng required' });
  const r = await pool.query(
    `INSERT INTO hazards (type, description, lat, lng, location)
     VALUES ($1, $2, $3, $4, ST_MakePoint($5, $6)::geography) RETURNING *`,
    [type, description || null, lat, lng, lng, lat]
  );
  res.status(201).json(r.rows[0]);
});
 
// POST /api/hazards/:id/vote
hazardsRouter.post('/:id/vote', async (req, res) => {
  const delta = req.body.vote === 'up' ? 1 : -1;
  const r = await pool.query(
    'UPDATE hazards SET upvotes = upvotes + $1 WHERE id = $2 RETURNING upvotes',
    [delta, req.params.id]
  );
  res.json(r.rows[0] || { error: 'Not found' });
});
