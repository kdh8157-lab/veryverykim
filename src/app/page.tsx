import Link from 'next/link';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const hdrs = await headers();
  const resellerSub = hdrs.get('x-reseller-subdomain');
  const supabase = await createClient();

  let storeTitle = '베리베리킴';
  if (resellerSub) {
    const { data: res } = await supabase.from('resellers').select('shop_name').eq('subdomain', resellerSub).eq('approved', true).single();
    if (res?.shop_name) storeTitle = res.shop_name;
  }

  const { data: products } = await supabase.from('products').select('*').eq('is_active', true).order('created_at');

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      <header className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{storeTitle}</h1>
          <p className="text-xs text-slate-500">가로·세로 자동견적 &amp; 셀프 디자인 인쇄</p>
        </div>
        {/* 일반 고객용 메뉴만 노출 (관리자·공급업체·리셀러 메뉴는 로그인 후 별도 URL로 분리) */}
        <nav className="flex items-center gap-3 text-sm font-semibold">
          <Link href="/editor" className="px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">셀프 디자인 에디터</Link>
          <Link href="/login" className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100">로그인 / 회원가입</Link>
        </nav>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(products || []).map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-sm">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">{p.category}</span>
            <h2 className="text-lg font-bold text-slate-900">{p.name}</h2>
            <p className="text-xs text-slate-500">{p.description}</p>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
              <span className="text-slate-500">{p.default_width_cm}×{p.default_height_cm}cm 기준</span>
              <span className="font-extrabold text-indigo-600">{p.base_price.toLocaleString()}원~</span>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
