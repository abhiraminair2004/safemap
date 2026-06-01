import { useState } from 'react';
import axios from 'axios';

const SOS_TYPES = [
  { type: 'fire_station', label: 'Fire',     emoji: '🔥', color: 'bg-red-500 hover:bg-red-600',       canSOS: true },
  { type: 'police',       label: 'Police',   emoji: '👮', color: 'bg-blue-700 hover:bg-blue-800',     canSOS: true },
  { type: 'hospital',     label: 'Medical',  emoji: '🏥', color: 'bg-green-600 hover:bg-green-700',   canSOS: true },
  { type: 'pharmacy',     label: 'Pharmacy', emoji: '💊', color: 'bg-purple-600 hover:bg-purple-700', canSOS: false },
  { type: 'toilet',       label: 'Toilet',   emoji: '🚻', color: 'bg-yellow-500 hover:bg-yellow-600', canSOS: false },
  { type: 'fuel',         label: 'Fuel',     emoji: '⛽', color: 'bg-gray-700 hover:bg-gray-800',     canSOS: false },
];

interface Station {
  id: string;
  name: string;
  distance_meters: number;
  phone?: string;
  lat: number;
  lng: number;
  type: string;
}

interface Props {
  userLat: number | null;
  userLng: number | null;
  onStationFound: (station: Station) => void;
  onNavigate: (station: Station) => void;
}

export function SOSPanel({ userLat, userLng, onStationFound, onNavigate }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const [result, setResult] = useState<Station | null>(null);

  // ✅ ADDED
  const [status, setStatus] = useState<any>(null);

  const [sosSent, setSosSent] = useState(false);
  const [sosLoading, setSosLoading] = useState(false);
  const [activeCanSOS, setActiveCanSOS] = useState(false);

  async function handleFind(type: string, label: string, canSOS: boolean) {
    if (!userLat || !userLng) {
      alert('Location not available yet. Please allow location access and try again.');
      return;
    }

    setLoading(type);
    setResult(null);

    // ✅ ADDED
    setStatus(null);

    setSosSent(false);
    setActiveCanSOS(canSOS);

    try {
      const res = await axios.get('http://localhost:3000/api/stations/nearest', {
        params: { type, lat: userLat, lng: userLng }
      });

      const station = res.data.stations[0];

      if (!station) {
        alert(`No ${label} found within 10km of your location`);
        return;
      }

      setResult(station);
      onStationFound(station);

      // ✅ ADDED (fetch status)
      try {
        const statusRes = await axios.get(`http://localhost:3000/api/stations/${station.id}/status`);
        setStatus(statusRes.data);
      } catch {
        console.log('Failed to fetch status');
      }

    } catch {
      alert('Network error. Is the backend running on port 3000?');
    } finally {
      setLoading(null);
    }
  }

  async function handleSendSOS() {
    if (!result || !userLat || !userLng) return;

    setSosLoading(true);
    try {
      await axios.post('http://localhost:3000/api/alerts', {
        type: result.type,
        lat: userLat,
        lng: userLng,
        stationId: result.id,
        stationName: result.name,
      });
      setSosSent(true);
    } catch {
      alert('Failed to send SOS. Is the backend running?');
    } finally {
      setSosLoading(false);
    }
  }

  return (
    <div className="absolute bottom-0 left-0 right-0 z-[1000] p-3 bg-white/95 backdrop-blur shadow-2xl rounded-t-3xl">
      {result && (
        <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-2xl">
          <p className="font-bold text-gray-800">📍 {result.name}</p>
          <p className="text-sm text-gray-500">{result.distance_meters}m away</p>

          {/* ✅ ADDED STATUS UI (exact minimal block) */}
          {status && (
            <div className='flex items-center gap-2 mt-1'>
              <span className={`w-2 h-2 rounded-full ${status.status === 'available' ? 'bg-green-500' : 'bg-yellow-500'}`} />
              <span className='text-xs text-gray-500'>
                {status.status === 'available'
                  ? 'Available'
                  : `Busy – ${status.wait_mins} min wait`}
                {status.capacity_pct > 0 && ` • ${status.capacity_pct}% capacity`}
              </span>
            </div>
          )}

          <div className="mt-2 flex gap-2">
            <button
              onClick={() => onNavigate(result)}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-xl font-bold text-sm">
              🗺️ Go
            </button>

            {result.phone && (
              <a href={`tel:${result.phone}`}
                className="flex-1 flex items-center justify-center gap-2 bg-green-500 text-white py-2 rounded-xl font-bold text-sm">
                📞 Call
              </a>
            )}

            {activeCanSOS && !sosSent && (
              <button
                onClick={handleSendSOS}
                disabled={sosLoading}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-2 rounded-xl font-bold text-sm disabled:opacity-50">
                {sosLoading ? 'Sending...' : '🆘 SOS'}
              </button>
            )}

            {sosSent && (
              <div className="flex-1 flex items-center justify-center gap-2 bg-gray-400 text-white py-2 rounded-xl font-bold text-sm">
                ✅ Sent
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {SOS_TYPES.map(({ type, label, emoji, color, canSOS }) => (
          <button key={type} onClick={() => handleFind(type, label, canSOS)}
            disabled={!!loading}
            className={`${color} text-white rounded-2xl py-4 font-bold shadow-md
              active:scale-95 transition-all duration-150 disabled:opacity-50`}>
            <div className="text-3xl mb-1">{emoji}</div>
            <div className="text-xs">{loading === type ? 'Finding...' : label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}