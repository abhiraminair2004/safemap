import { useState, useCallback } from 'react';
import axios from 'axios';
import { useVoice } from '../hooks/useVoice';

interface Station {
  name: string;
  distance_meters: number;
  lat: number;
  lng: number;
  phone?: string;
  type: string;
}

interface Props {
  userLat: number | null;
  userLng: number | null;
  mapInstance: any;
  onStationFound: (station: Station) => void;
  onNavigate: (station: Station) => void;
  onSOS: (type: string) => void;
}

export function VoiceAssistant({ userLat, userLng, mapInstance, onStationFound, onNavigate, onSOS }: Props) {
  const [pending, setPending] = useState<{ station: Station; action: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const handleIntent = useCallback(async (action: string, type: string, transcript: string) => {
    if (!userLat || !userLng) {
      setStatusMsg('Location not available');
      return;
    }
    setStatusMsg(`Looking for nearest ${type.replace('_', ' ')}...`);

    try {
      const res = await axios.get('http://localhost:3000/api/stations/nearest', {
        params: { type, lat: userLat, lng: userLng }
      });
      const station = res.data.stations[0];
      if (!station) {
        setStatusMsg(`No ${type} found nearby`);
        window.speechSynthesis.speak(
          new SpeechSynthesisUtterance(`Sorry, no ${type.replace('_', ' ')} found within 10 kilometers`)
        );
        return;
      }
      setPending({ station, action });
      const dist = station.distance_meters;
      const distText = dist > 1000 ? `${(dist / 1000).toFixed(1)} kilometers` : `${dist} meters`;
      const u = new SpeechSynthesisUtterance(
        `Found ${station.name}, ${distText} away. Shall I navigate there?`
      );
      u.lang = 'en-IN';
      window.speechSynthesis.speak(u);
      setStatusMsg(`Found: ${station.name} (${station.distance_meters}m)`);
    } catch {
      setStatusMsg('Error finding station');
    }
  }, [userLat, userLng]);

  const { listening, startListening } = useVoice(handleIntent);

  function confirmNavigation() {
    if (!pending || !userLat || !userLng) return;
    onStationFound(pending.station);
    onNavigate(pending.station);
    if (pending.action === 'sos') {
      onSOS(pending.station.type);
    }
    setPending(null);
    setStatusMsg('');
  }

  return (
    <div className="absolute top-2 right-4 z-[1000] flex flex-col items-end gap-2 mt-20">
      {/* Voice button */}
      <button onClick={startListening}
        className={`w-12 h-12 rounded-full shadow-2xl font-bold text-2xl
          transition-all duration-200 active:scale-90
          ${listening ? 'bg-red-500 text-white animate-pulse scale-110' : 'bg-white text-gray-700 hover:bg-gray-50'}`}>
        🎙️
      </button>

      {/* Status message */}
      {statusMsg && (
        <div className="bg-white rounded-2xl shadow-lg px-4 py-2 text-sm max-w-[200px] text-right">
          {statusMsg}
        </div>
      )}

      {/* Confirmation card */}
      {pending && (
        <div className="bg-white rounded-2xl shadow-xl p-4 w-56">
          <p className="font-bold text-sm mb-1">📍 {pending.station.name}</p>
          <p className="text-gray-500 text-xs mb-3">{pending.station.distance_meters}m away</p>
          <div className="flex gap-2">
            <button onClick={confirmNavigation}
              className="flex-1 bg-blue-600 text-white py-2 rounded-xl text-sm font-bold">
              Go ✓
            </button>
            <button onClick={() => { setPending(null); setStatusMsg(''); }}
              className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-xl text-sm">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Voice hint */}
      {!listening && !pending && (
        <div className="bg-white/90 rounded-xl px-3 py-1.5 text-xs text-gray-500 shadow">
          Tap 🎙️ and speak
        </div>
      )}
    </div>
  );
}