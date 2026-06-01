import { pool } from './index';

const BBOX = '18.4,73.7,18.7,74.0';

const STATION_TYPES: Record<string, string> = {
  hospital:     '"amenity"="hospital"',
  pharmacy:     '"amenity"="pharmacy"',
  police:       '"amenity"="police"',
  fire_station: '"amenity"="fire_station"',
  toilet:       '"amenity"="toilets"',
  fuel:         '"amenity"="fuel"',
};

// Add this helper
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function seed() {
  console.log('Clearing old station data...');
  await pool.query('DELETE FROM stations');

  for (const [type, query] of Object.entries(STATION_TYPES)) {
    const overpassQuery = `[out:json];node[${query}](${BBOX});out;`;

    try {
      console.log(`Fetching ${type} data from OpenStreetMap...`);

      // Wait 5 seconds between each request to avoid rate limiting
      await sleep(5000);

      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(overpassQuery)}`,
      });

      const text = await res.text();

      if (text.trim().startsWith('<')) {
        throw new Error(`Overpass API returned XML error: ${text.slice(0, 200)}`);
      }

      const data = JSON.parse(text) as any;
      const elements = data.elements || [];

      let count = 0;
      for (const node of elements) {
        await pool.query(
          `INSERT INTO stations (name, type, phone, address, lat, lng, location)
           VALUES ($1, $2, $3, $4, $5, $6, ST_MakePoint($7, $8)::geography)`,
          [
            node.tags?.name || `Unknown ${type}`,
            type,
            node.tags?.phone || null,
            node.tags?.['addr:full'] || node.tags?.['addr:street'] || null,
            node.lat,
            node.lon,
            node.lon,
            node.lat
          ]
        );
        count++;
      }
      console.log(`  Seeded ${count} ${type} locations`);
    } catch (err: any) {
      console.error(`  Failed to seed ${type}: ${err.message}`);
    }
  }

  const result = await pool.query('SELECT COUNT(*) FROM stations');
  console.log(`\nTotal stations in DB: ${result.rows[0].count}`);
  console.log('Seeding complete!');
  process.exit(0);
}

seed();