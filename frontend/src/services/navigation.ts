// Navigation service using Leaflet Routing Machine + free OSRM routing server
 
let currentRoute: any = null;
 
function speak(text: string) {
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-IN';
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
}
 
export function navigateTo(
  map: any,
  fromLat: number, fromLng: number,
  toLat: number, toLng: number,
  stationName: string
) {
  const L = (window as any).L;
  if (!L || !L.Routing) {
    console.error('Leaflet Routing Machine not loaded');
    return;
  }
 
  // Remove previous route if exists
  if (currentRoute) {
    try { map.removeControl(currentRoute); } catch (e) {}
    currentRoute = null;
  }
 
  speak(`Calculating route to ${stationName}`);
 
  currentRoute = L.Routing.control({
    waypoints: [
      L.latLng(fromLat, fromLng),   // Start: user location
      L.latLng(toLat, toLng)         // End: station
    ],
    routeWhileDragging: false,
    addWaypoints: false,
    draggableWaypoints: false,
    fitSelectedRoutes: true,
    showAlternatives: false,
    router: L.Routing.osrmv1({
      serviceUrl: 'https://router.project-osrm.org/route/v1',  // Free!
      profile: 'driving'
    }),
    lineOptions: {
      styles: [{ color: '#2E86C1', weight: 5, opacity: 0.8 }]
    }
  });
 
  currentRoute.on('routesfound', (e: any) => {
    const route = e.routes[0];
    const distKm = (route.summary.totalDistance / 1000).toFixed(1);
    const timeMin = Math.round(route.summary.totalTime / 60);
 
    speak(`Route found to ${stationName}. ${distKm} kilometers, about ${timeMin} minutes.`);
 
    // Speak first instruction after a short delay
    if (route.instructions && route.instructions.length > 0) {
      setTimeout(() => {
        speak(route.instructions[0].text);
      }, 4000);
    }
  });
 
  currentRoute.on('routingerror', () => {
    speak('Could not calculate route. Please try again.');
  });
 
  currentRoute.addTo(map);
  return currentRoute;
}
 
export function clearNavigation(map: any) {
  if (currentRoute) {
    try { map.removeControl(currentRoute); } catch (e) {}
    currentRoute = null;
  }
}
