import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SOSPanel } from './SOSPanel';
import { ChatBot } from './ChatBot';
import { VoiceAssistant } from './VoiceAssistant';
import { HazardLayer } from './HazardLayer';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapProps {
  token?: string | null;
  user?: any;
  onOpenMedical?: () => void;
}

export function Map({ token, user, onOpenMedical }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const stationMarker = useRef<L.Marker | null>(null);
  const routeLine = useRef<L.Polyline | null>(null);

  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [mapReady, setMapReady] = useState<L.Map | null>(null); // 👈 state version so children re-render

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current).setView([18.52, 73.85], 13);
    mapInstance.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const pos = { lat: coords.latitude, lng: coords.longitude };
      setUserPos(pos);
      map.setView([pos.lat, pos.lng], 15);
      L.marker([pos.lat, pos.lng])
        .addTo(map)
        .bindPopup('<b>📍 You are here</b>')
        .openPopup();
    });

    setMapReady(map); // 👈 trigger re-render so children get the real map instance
  }, []);

  const drawRoute = useCallback(async (
    fromLat: number, fromLng: number,
    toLat: number, toLng: number
  ) => {
    if (!mapInstance.current) return;

    if (routeLine.current) {
      mapInstance.current.removeLayer(routeLine.current);
      routeLine.current = null;
    }

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/` +
        `${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.code !== 'Ok' || !data.routes?.[0]) {
        console.error('OSRM routing failed:', data);
        return;
      }

      const coords = data.routes[0].geometry.coordinates.map(
        ([lng, lat]: [number, number]) => [lat, lng] as [number, number]
      );

      routeLine.current = L.polyline(coords, {
        color: '#2563EB',
        weight: 5,
        opacity: 0.8,
      }).addTo(mapInstance.current);

      mapInstance.current.fitBounds(routeLine.current.getBounds(), { padding: [40, 40] });

    } catch (err) {
      console.error('Route drawing failed:', err);
    }
  }, []);

  const handleStationFound = useCallback((station: any) => {
    if (!mapInstance.current) return;

    if (stationMarker.current) {
      mapInstance.current.removeLayer(stationMarker.current);
    }

    stationMarker.current = L.marker([station.lat, station.lng])
      .addTo(mapInstance.current)
      .bindPopup(`<b>${station.name}</b><br>${station.distance_meters}m away`)
      .openPopup();

    mapInstance.current.panTo([station.lat, station.lng]);
  }, []);

  const handleNavigate = useCallback((station: any) => {
    if (!userPos) return;
    drawRoute(userPos.lat, userPos.lng, station.lat, station.lng);
  }, [userPos, drawRoute]);

  function handleSOS(type: string) {
    console.log('SOS triggered for:', type);
  }

  return (
    <div className="relative w-full h-screen">

      <div ref={mapRef} style={{ height: 'calc(100vh - 200px)' }} />

      {onOpenMedical && token && (
        <button
          onClick={onOpenMedical}
          className="absolute top-4 right-4 z-[1000] bg-white rounded-full
          shadow-lg px-3 py-2 text-sm font-medium flex items-center gap-2"
        >
          🏥 Medical ID
        </button>
      )}

      <VoiceAssistant
        userLat={userPos?.lat ?? null}
        userLng={userPos?.lng ?? null}
        mapInstance={mapReady} // 👈 use state version
        onStationFound={handleStationFound}
        onNavigate={handleNavigate}
        onSOS={handleSOS}
      />

      <HazardLayer
        userLat={userPos?.lat ?? null}
        userLng={userPos?.lng ?? null}
        mapInstance={mapReady} // 👈 use state version
      />

      <ChatBot />

      <SOSPanel
        userLat={userPos?.lat ?? null}
        userLng={userPos?.lng ?? null}
        onStationFound={handleStationFound}
        onNavigate={handleNavigate}
      />
    </div>
  );
}