'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const supabase = createClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err || !data.user) {
      setError(err?.message || '로그인 실패');
      return;
    }
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single();
    const role = profile?.role || 'customer';
    if (role === 'admin') router.push('/admin');
    else if (role === 'reseller') router.push('/partner');
    else if (role === 'supplier') router.push('/vendor');
    else if (role === 'designer') router.push('/designer');
    else router.push('/');
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={handleLogin} className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md w-full space-y-4 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-900">로그인</h1>
        <p className="text-xs text-slate-500">권한(고객·리셀러·공급업체·디자이너·관리자)에 따라 전용 페이지로 이동합니다.</p>
        {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}
        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="이메일" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="비밀번호" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700">로그인</button>
      </form>
    </div>
  );
}
