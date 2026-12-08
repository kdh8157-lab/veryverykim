import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') redirect('/');

  const { data: products } = await supabase.from('products').select('*');
  const { data: resellers } = await supabase.from('resellers').select('*');
  const { data: suppliers } = await supabase.from('suppliers').select('*');
  const { data: orders } = await supabase.from('orders').select('*').order('created_at', { ascending: false });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">본사 통합 관리자 페이지 (/admin)</h1>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">등록 상품</p><p className="text-2xl font-extrabold">{products?.length || 0}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">전체 주문</p><p className="text-2xl font-extrabold">{orders?.length || 0}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">리셀러</p><p className="text-2xl font-extrabold">{resellers?.length || 0}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">공급업체</p><p className="text-2xl font-extrabold">{suppliers?.length || 0}</p></div>
      </div>
    </div>
  );
}
