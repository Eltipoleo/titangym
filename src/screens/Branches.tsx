import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Coordenadas de ejemplo: cámbialas por las reales de cada sucursal
const SUCURSALES: { n: string; p: [number, number] }[] = [
  { n: 'TitanGym Centro', p: [21.8853, -102.2916] },
  { n: 'TitanGym Jesús María', p: [21.9585, -102.3446] },
  { n: 'TitanGym Norte', p: [21.93, -102.28] },
];

export default function Branches() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const map = L.map(el.current!).setView([21.92, -102.3], 11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
    SUCURSALES.forEach(s => L.circleMarker(s.p, { radius: 9, color: '#0F6B6B', fillOpacity: 0.9 }).addTo(map).bindPopup(s.n));
    return () => { map.remove(); };
  }, []);
  return <div ref={el} className="map" />;
}
