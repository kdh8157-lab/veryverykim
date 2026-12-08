import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function DesignerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: jobs } = await supabase.from('design_jobs').select('*');

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">디자이너 작업실 (/designer)</h1>
      <p className="text-sm text-slate-600">의뢰 대기 및 내 작업 목록: {jobs?.length || 0}건</p>
    </div>
  );
}
