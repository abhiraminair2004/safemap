import { useEffect, useState, useRef } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const HAZARD_TYPES = [
  { type: 'flood',    emoji: '🌊', label: 'Flood' },
  { type: 'fire',     emoji: '🔥', label: 'Fire' },
  { type: 'accident', emoji: '💥', label: 'Accident' },
  { type: 'wire',     emoji: '⚡', label: 'Downed Wire' },
  { type: 'gas',      emoji: '☁️', label: 'Gas Leak' },
  { type: 'crime',    emoji: '🚨', label: 'Crime' },
];

interface Props { userLat: number | null; userLng: number | null; mapInstance: any; }

export function HazardLayer({ userLat, userLng, mapInstance }: Props) {
  const [hazards, setHazards] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'flood', description: '' });
  const heatRef = useRef<any>(null);

  async function loadHazards() {
    if (!userLat || !userLng) return;
    try {
      const res = await axios.get(`${API}/api/hazards/nearby`, {
        params: { lat: userLat, lng: userLng }
      });
      setHazards(res.data);
      updateHeatmap(res.data);
    } catch (e) {
      console.error('Hazards load failed:', e);
    }
  }

  function updateHeatmap(data: any[]) {
    const L = (window as any).L;
    if (!L || !mapInstance || !L.heatLayer) return;
    if (heatRef.current) mapInstance.removeLayer(heatRef.current);
    if (data.length === 0) return;
    const points = data.map(h => [h.lat, h.lng, 0.8]);
    heatRef.current = (L as any).heatLayer(points, {
      radius: 35, blur: 25, maxZoom: 17,
      gradient: { 0.4: 'yellow', 0.7: 'orange', 1.0: 'red' }
    }).addTo(mapInstance);
  }

  async function submitHazard() {
    if (!userLat || !userLng) { alert('Location required'); return; }
    await axios.post(`${API}/api/hazards`, { ...form, lat: userLat, lng: userLng });
    setShowForm(false);
    setForm({ type: 'flood', description: '' });
    loadHazards();
  }

  useEffect(() => {
    if (!userLat || !userLng) return;
    loadHazards();
    const interval = setInterval(loadHazards, 60_000);
    return () => clearInterval(interval);
  }, [userLat, userLng]);

  // Re-render heatmap when mapInstance becomes available
  useEffect(() => {
    if (mapInstance && hazards.length > 0) {
      updateHeatmap(hazards);
    }
  }, [mapInstance]);

  return (
    <>
      {/* Report button */}
      <button onClick={() => setShowForm(s => !s)}
        className='absolute top-16 left-4 z-[1000] bg-white rounded-full
          shadow-lg px-3 py-2 text-sm font-medium flex items-center gap-1
          hover:bg-gray-50 active:scale-95 transition-all'>
        ⚠️ Report
      </button>

      {/* Hazard count badge */}
      {hazards.length > 0 && (
        <div className='absolute top-14 left-24 z-[1000] bg-red-500 text-white
          rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold'>
          {hazards.length}
        </div>
      )}

      {/* Report form */}
      {showForm && (
        <div className='absolute top-28 left-4 z-[1000] bg-white rounded-2xl shadow-xl p-4 w-60 border border-gray-100'>
          <p className='font-bold text-sm mb-3'>⚠️ Report Hazard at Your Location</p>
          <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
            className='w-full border rounded-xl px-3 py-2 text-sm mb-2 outline-none'>
            {HAZARD_TYPES.map(h => (
              <option key={h.type} value={h.type}>{h.emoji} {h.label}</option>
            ))}
          </select>
          <input placeholder='Description (optional)' value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            className='w-full border rounded-xl px-3 py-2 text-sm mb-3 outline-none focus:border-orange-400' />
          <div className='flex gap-2'>
            <button onClick={submitHazard}
              className='flex-1 bg-orange-500 text-white py-2 rounded-xl text-sm font-bold'>
              Submit
            </button>
            <button onClick={() => setShowForm(false)}
              className='flex-1 bg-gray-100 py-2 rounded-xl text-sm'>
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}