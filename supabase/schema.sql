-- 베리베리킴 (VeryVeryKim) Supabase PostgreSQL 스키마 및 RLS 보안 정책

create extension if not exists "uuid-ossp";

-- 1. 사용자 프로필 & 권한
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'reseller', 'supplier', 'designer', 'admin')),
  credits integer not null default 0,
  created_at timestamptz default now()
);

-- 2. 상품 및 자동견적 계산식
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  category text not null,
  description text,
  base_price integer not null default 5000,
  per_sqm_price integer not null default 10000,
  default_width_cm integer not null default 100,
  default_height_cm integer not null default 100,
  options jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- 3. 리셀러 파트너 (독립 몰 & 수수료)
create table public.resellers (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade unique,
  shop_name text not null,
  subdomain text not null unique,
  owner_name text not null,
  phone text not null,
  commission_rate numeric(4,2) not null default 0.12,
  approved boolean not null default false,
  created_at timestamptz default now()
);

-- 4. 지역별 공급업체 (실사출력 장비 보유)
create table public.suppliers (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade unique,
  company_name text not null,
  region text not null,
  daily_capacity text not null default '일 200건',
  equipment text[] not null default '{}',
  approved boolean not null default false,
  created_at timestamptz default now()
);

-- 5. 주문 내역
create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  order_code text not null unique,
  customer_id uuid references public.profiles(id),
  reseller_id uuid references public.resellers(id),
  supplier_id uuid references public.suppliers(id),
  items jsonb not null,
  supply_amount integer not null,
  vat_amount integer not null,
  total_amount integer not null,
  payment_method text not null check (payment_method in ('credit', 'card')),
  reseller_commission integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'producing', 'shipped', 'completed')),
  created_at timestamptz default now()
);

-- 6. 적립금 입출금 내역
create table public.credit_transactions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  amount integer not null,
  tx_type text not null check (tx_type in ('charge', 'use')),
  description text not null,
  created_at timestamptz default now()
);

-- 7. 디자이너 의뢰 작업
create table public.design_jobs (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references public.orders(id) on delete cascade,
  designer_id uuid references public.profiles(id),
  title text not null,
  spec text not null,
  fee integer not null default 30000,
  status text not null default 'open' check (status in ('open', 'in_progress', 'completed')),
  created_at timestamptz default now()
);

-- RLS 활성화 (본인 데이터만 조회되도록 DB 레벨 차단)
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.resellers enable row level security;
alter table public.suppliers enable row level security;
alter table public.orders enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.design_jobs enable row level security;

create policy "Anyone can view active products" on public.products for select using (is_active = true);
create policy "Admin manages products" on public.products for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Admin views all profiles" on public.profiles for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "Reseller views only own record" on public.resellers for select using (
  user_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "Supplier views only own record" on public.suppliers for select using (
  user_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "Scoped order access" on public.orders for select using (
  customer_id = auth.uid()
  or exists (select 1 from public.resellers r where r.id = reseller_id and r.user_id = auth.uid())
  or exists (select 1 from public.suppliers s where s.id = supplier_id and s.user_id = auth.uid())
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- 기본 상품 초기 데이터
insert into public.products (name, category, description, base_price, per_sqm_price, default_width_cm, default_height_cm, options) values
('프리미엄 현수막', '실사출력', '고해상도 수성/솔벤트 실사출력', 5000, 6500, 300, 90, '[{"label":"열재단 기본","extra":0},{"label":"사방 아일렛+로프","extra":2500}]'::jsonb),
('유포지 / 캘지 시트지', '실사출력', '고점착/리무버블 시트지', 6000, 14000, 120, 80, '[{"label":"무광 코팅","extra":0},{"label":"리무버블","extra":4500}]'::jsonb),
('허니콤보드 가벽 16mm', '허니콤보드·매대', '친환경 종이 허니콤보드 전시부스 가벽', 15000, 38000, 120, 200, '[{"label":"단면 UV","extra":0},{"label":"양면 UV","extra":18000}]'::jsonb),
('종이매대 3단 진열대', '허니콤보드·매대', '맞춤 인쇄 골판지 진열대', 25000, 29000, 50, 140, '[{"label":"기본 3단","extra":0},{"label":"원터치 접이식","extra":8000}]'::jsonb),
('아크릴 키링 굿즈', '굿즈', '양면 UV 인쇄 및 레이저 커팅', 2200, 45000, 6, 6, '[{"label":"단면+D링","extra":0},{"label":"양면접합","extra":800}]'::jsonb),
('프리미엄 캔버스 액자', '캔버스액자', '면 캔버스 + 원목 프레임', 15000, 48000, 60, 45, '[{"label":"기본 원목","extra":0},{"label":"관액자","extra":14000}]'::jsonb),
('LED 아크릴·채널 간판', '간판', '실내외 포인트 간판', 55000, 120000, 100, 40, '[{"label":"아크릴 스카시","extra":0},{"label":"LED 후광","extra":45000}]'::jsonb);
