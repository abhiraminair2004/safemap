import { useState } from 'react';
import axios from 'axios';
 
interface Props {
  onAuth: (token: string, user: any) => void;
}
 
export function AuthModal({ onAuth }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ email: '', name: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
 
  async function submit() {
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/login' : '/register';
      const res = await axios.post(`http://localhost:3000/api/auth${endpoint}`, form);
      onAuth(res.data.token, res.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }
 
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[2000] p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">
        <h2 className="text-2xl font-bold text-center mb-1">🗺️ SafeMap</h2>
        <p className="text-center text-gray-500 text-sm mb-6">Emergency Safety Navigator</p>
 
        <div className="flex gap-2 mb-6">
          {(['login', 'register'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-xl font-medium text-sm transition-all
                ${mode === m ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>
 
        <div className="space-y-3">
          {mode === 'register' && (
            <input placeholder="Full Name" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400" />
          )}
          <input placeholder="Email" type="email" value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400" />
          <input placeholder="Password" type="password" value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && submit()}
            className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400" />
        </div>
 
        {error && <p className="text-red-500 text-sm mt-3 text-center">{error}</p>}
 
        <button onClick={submit} disabled={loading}
          className="mt-4 w-full bg-blue-600 text-white py-3 rounded-xl font-bold
            disabled:opacity-60 hover:bg-blue-700 transition-colors">
          {loading ? '...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </div>
    </div>
  );
}
