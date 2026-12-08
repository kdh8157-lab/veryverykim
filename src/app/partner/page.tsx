import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function PartnerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: reseller } = await supabase.from('resellers').select('*').eq('user_id', user.id).single();
  if (!reseller) redirect('/');

  const { data: orders } = await supabase.from('orders').select('*').eq('reseller_id', reseller.id);
  const totalCommission = (orders || []).reduce((s: number, o: { reseller_commission?: number }) => s + (o.reseller_commission || 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{reseller.shop_name} 파트너 관리 (/partner)</h1>
      <p className="text-sm text-slate-600">전용 주소: <strong>{reseller.subdomain}.veryverykim.com</strong> · 누적 수수료: <strong className="text-emerald-600">{totalCommission.toLocaleString()}원</strong></p>
    </div>
  );
}

