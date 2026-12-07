import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import TermsScreen from './screens/TermsScreen';

function Root() {
  const { session, profile, loading, acceptTerms } = useAuth();
  if (loading || (session && !profile)) return <main className="screen"><p className="sub">Cargando…</p></main>;
  if (!session) return <LoginScreen />;
  if (!profile!.terms_accepted) return <TermsScreen onAccept={acceptTerms} />;
  return <HomeScreen />;
}

export default function App() {
  return <AuthProvider><Root /></AuthProvider>;
}
