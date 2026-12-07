import { useCallback, useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import PermisosCard from './PermisosCard';
import Branches from './Branches';

export default function HomeScreen() {
  const { profile, signOut } = useAuth();
  const [qr, setQr] = useState<{ token: string; exp: number } | null>(null);
  const [now, setNow] = useState(Math.floor(Date.now() / 1000));
  const [validUntil, setValidUntil] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const fetching = useRef(false);

  const loadMembership = useCallback(async () => {
    const { data } = await supabase.from('memberships').select('valid_until').maybeSingle();
    setValidUntil(data?.valid_until ?? null);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  // QR firmado por el servidor: se pide uno nuevo cuando quedan <= 5 s
  useEffect(() => {
    if (fetching.current || (qr && qr.exp - now > 5)) return;
    fetching.current = true;
    supabase.functions.invoke('qr', { body: { action: 'issue' } })
      .then(({ data }) => { if (data?.token) setQr(data); else setMsg('No se pudo generar el QR (¿desplegaste las funciones?).'); })
      .finally(() => { fetching.current = false; });
  }, [now, qr]);

  // Al volver de Stripe: confirmar pago en el servidor
  useEffect(() => {
    loadMembership();
    const id = new URLSearchParams(location.search).get('session_id');
    if (!id) return;
    history.replaceState({}, '', location.pathname);
    supabase.functions.invoke('confirm-payment', { body: { session_id: id } }).then(({ error }) => {
      setMsg(error ? 'No se pudo confirmar el pago.' : '¡Pago confirmado! Te enviamos el recibo por correo.');
      loadMembership();
    });
  }, [loadMembership]);

  const pay = async () => {
    setMsg('');
    const { data } = await supabase.functions.invoke('create-payment');
    if (data?.url) location.href = data.url; else setMsg('No se pudo iniciar el pago.');
  };

  const active = !!validUntil && new Date(validUntil) > new Date();
  const left = qr ? Math.max(0, qr.exp - now) : 0;

  return (
    <main className="screen">
      <h1>Hola, {profile?.nombre || 'socio'}</h1>
      <p className="sub">Muestra este código en el torniquete.</p>

      <div className="qr">
        {qr ? <QRCodeSVG value={qr.token} size={220} /> : <p>Generando QR…</p>}
        <div className="bar"><span className={left <= 5 ? 'low' : ''} style={{ width: `${(left / 35) * 100}%` }} /></div>
        <small>Código firmado · se renueva solo</small>
      </div>

      <div className="card">
        <span className={`badge ${active ? 'ok' : ''}`}>{active ? 'Membresía activa' : 'Sin membresía activa'}</span>
        <p>{active ? `Vigente hasta el ${new Date(validUntil!).toLocaleDateString('es-MX')}` : 'Paga tu mensualidad ($599 MXN) para habilitar el acceso.'}</p>
        <button className="btn" onClick={pay}>{active ? 'Renovar membresía' : 'Pagar membresía'}</button>
        {msg && <p className="sub" style={{ margin: '12px 0 0' }}>{msg}</p>}
      </div>
      <PermisosCard />

      <h2 style={{ marginBottom: 0 }}>Sucursales</h2>
      <Branches />
      <button className="link" onClick={signOut}>Cerrar sesión</button>
    </main>
  );
}
