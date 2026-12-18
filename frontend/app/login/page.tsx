'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await authApi.register(email, password, nom);
      }
      const r = await authApi.login(email, password);
      localStorage.setItem('rstac_token', r.access_token);
      router.push('/');
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Connexion impossible. Vérifie que le serveur est démarré.'
      );
    } finally {
      setLoading(false);
    }
  }

  const input: React.CSSProperties = {
    width: '100%', fontSize: '14px', padding: '9px 12px', borderRadius: '6px',
    border: '1px solid #d1d5db', background: '#f9fafb', color: '#111',
    outline: 'none', fontFamily: 'inherit',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
      <form onSubmit={submit} style={{ width: '340px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontSize: '18px', fontWeight: 600 }}>
          <span style={{ color: '#185FA5' }}>RSTAC</span> Assistant
        </div>
        <div style={{ fontSize: '13px', color: '#6b7280' }}>
          {mode === 'login' ? 'Connexion à votre compte' : 'Créer un compte technicien'}
        </div>
        {mode === 'register' && (
          <input style={input} placeholder="Nom complet" value={nom} onChange={(e) => setNom(e.target.value)} required />
        )}
        <input style={input} type="email" placeholder="Courriel" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input style={input} type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        {error && <div style={{ fontSize: '12px', color: '#dc2626' }}>{String(error)}</div>}
        <button type="submit" disabled={loading} style={{ padding: '10px', borderRadius: '6px', border: 'none', background: '#185FA5', color: '#fff', fontSize: '14px', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
          {loading ? '…' : mode === 'login' ? 'Se connecter' : 'Créer le compte'}
        </button>
        <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} style={{ background: 'none', border: 'none', color: '#185FA5', fontSize: '12px', cursor: 'pointer' }}>
          {mode === 'login' ? 'Pas de compte ? Créer un compte' : 'Déjà un compte ? Se connecter'}
        </button>
      </form>
    </div>
  );
}
