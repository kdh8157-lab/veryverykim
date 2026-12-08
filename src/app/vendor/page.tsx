import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function VendorPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: supplier } = await supabase.from('suppliers').select('*').eq('user_id', user.id).single();
  if (!supplier) redirect('/');

  const { data: orders } = await supabase.from('orders').select('*').eq('supplier_id', supplier.id);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{supplier.company_name} 발주 관리 (/vendor)</h1>
      <p className="text-sm text-slate-600">지역: {supplier.region} · 배정된 발주 건: <strong>{orders?.length || 0}건</strong></p>
    </div>
  );
}
