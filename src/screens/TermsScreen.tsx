import { useState } from 'react';

interface Props { onAccept: () => void; onClose?: () => void }

export default function TermsScreen({ onAccept, onClose }: Props) {
  const [ok, setOk] = useState(false);
  return (
    <main className="screen">
      <h1>Términos y condiciones</h1>
      <p className="sub">Versión 1.0 · TitanGym</p>
      <div className="terms">
        <p><strong>1. Código QR de acceso.</strong> El QR es personal e intransferible y cambia cada 30 segundos. No compartas capturas.</p>
        <p><strong>2. Pagos y cuotas.</strong> Las mensualidades se cobran según la membresía elegida. Si hay un adeudo, el acceso se bloquea hasta regularizarlo.</p>
        <p><strong>3. Reservas.</strong> Cancela tus clases grupales con al menos 2 horas de anticipación.</p>
        <p><strong>4. Datos personales.</strong> Usamos tus datos solo para operar tu membresía, según nuestro aviso de privacidad.</p>
      </div>
      <label className="check">
        <input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} />
        He leído y acepto los términos y condiciones
      </label>
      <button className="btn" disabled={!ok} onClick={onAccept}>Aceptar y continuar</button>
      {onClose && <button className="link" onClick={onClose}>Volver</button>}
    </main>
  );
}
