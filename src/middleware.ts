import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'veryverykim.com';
  const res = NextResponse.next();

  // 리셀러 서브도메인 감지 (예: busan.veryverykim.com) -> 본사 흔적 없이 리셀러 브랜드로 렌더링
  if (host.endsWith(rootDomain) && host !== rootDomain && host !== `www.${rootDomain}`) {
    const subdomain = host.replace(`.${rootDomain}`, '').split(':')[0];
    res.headers.set('x-reseller-subdomain', subdomain);
  }
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
