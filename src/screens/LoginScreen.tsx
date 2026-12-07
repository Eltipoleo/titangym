import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import TermsScreen from './TermsScreen';

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [register, setRegister] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (register && password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    if (register && !terms) return setError('Debes aceptar los términos y condiciones para registrarte.');
    setBusy(true);
    const err = register ? await signUp(nombre.trim(), email.trim(), password) : await signIn(email.trim(), password);
    setBusy(false);
    if (err) setError(err);
  };

  if (showTerms) {
    return <TermsScreen onClose={() => setShowTerms(false)} onAccept={() => { setTerms(true); setShowTerms(false); }} />;
  }

  return (
    <main className="screen">
      <h1>{register ? 'Crea tu cuenta' : 'Entra a TitanGym'}</h1>
      <p className="sub">{register ? 'Un minuto y tu QR de acceso queda listo.' : 'Tu QR de acceso te espera.'}</p>
      <form onSubmit={submit}>
        {register && <input placeholder="Nombre completo" required value={nombre} onChange={e => setNombre(e.target.value)} />}
        <input type="email" placeholder="Correo" required value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" placeholder="Contraseña" required value={password} onChange={e => setPassword(e.target.value)} />
        {register && (
          <button type="button" className="link" onClick={() => setShowTerms(true)}>
            {terms ? '✓ Términos aceptados' : 'Leer y aceptar términos y condiciones'}
          </button>
        )}
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>{register ? 'Crear cuenta' : 'Entrar'}</button>
      </form>
      <button className="link muted" onClick={() => { setRegister(!register); setError(''); }}>
        {register ? '¿Ya tienes cuenta? Entra' : '¿Sin cuenta? Regístrate'}
      </button>
    </main>
  );
}
