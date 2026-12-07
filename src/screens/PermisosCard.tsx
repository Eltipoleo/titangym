import { useState } from 'react';
import { pedirUbicacion, pedirMicrofono } from '../lib/permisos';

export default function PermisosCard() {
  const [ubi, setUbi] = useState('');
  const [mic, setMic] = useState('');

  const activarUbicacion = async () => {
    try {
      const { lat, lng } = await pedirUbicacion();
      setUbi(`✓ Ubicación activada (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    } catch (e) { setUbi((e as Error).message); }
  };

  const activarMicrofono = async () => {
    try { await pedirMicrofono(); setMic('✓ Micrófono activado'); }
    catch { setMic('Permiso de micrófono denegado'); }
  };

  return (
    <div className="card">
      <strong>Permisos</strong>
      <p className="sub" style={{ margin: '4px 0 12px' }}>
        La ubicación nos ayuda a mostrarte la sucursal más cercana. El micrófono es opcional.
      </p>
      <button className="btn" onClick={activarUbicacion}>Activar ubicación</button>
      {ubi && <p className="sub" style={{ margin: '8px 0 0' }}>{ubi}</p>}
      <button className="btn" style={{ marginTop: 10 }} onClick={activarMicrofono}>Activar micrófono</button>
      {mic && <p className="sub" style={{ margin: '8px 0 0' }}>{mic}</p>}
    </div>
  );
}