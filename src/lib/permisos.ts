import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

export async function pedirUbicacion() {
  if (Capacitor.isNativePlatform()) {
    const p = await Geolocation.requestPermissions();
    if (p.location !== 'granted' && p.coarseLocation !== 'granted') {
      throw new Error('Permiso de ubicación denegado');
    }
  }
  const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
  return { lat: pos.coords.latitude, lng: pos.coords.longitude };
}

export async function pedirMicrofono() {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Este dispositivo no permite usar el micrófono');
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  stream.getTracks().forEach(t => t.stop()); // solo pedimos el permiso, no grabamos
}