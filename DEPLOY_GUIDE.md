# 베리베리킴 (VeryVeryKim) 실제 사이트 배포 가이드

대표님께서 아래 **3단계 로그인 및 키 입력**만 완료하시면 바로 상용 서비스로 구동됩니다.

## 1단계: Supabase 프로젝트 생성 (DB + 로그인)
1. [Supabase](https://supabase.com/) 로그인 후 새 프로젝트 생성
2. 좌측 **SQL Editor**에 `supabase/schema.sql` 파일 내용을 그대로 붙여넣고 **Run** 클릭
3. **Project Settings -> API**에서 `Project URL`, `anon public key`, `service_role key` 복사

## 2단계: Pixabay 무료 API 키 발급 (스톡 사진·일러스트)
1. [Pixabay API](https://pixabay.com/api/docs/) 로그인 후 무료 API Key 복사
2. 이 키는 서버 환경변수(`PIXABAY_API_KEY`)에만 들어가므로 손님 화면에는 전혀 보이지 않습니다.

## 3단계: Vercel 배포
1. 이 폴더(`veryverykim-platform`)를 GitHub 저장소에 업로드
2. [Vercel](https://vercel.com/) 로그인 -> **Add New Project** -> GitHub 저장소 선택
3. **Environment Variables**에 `.env.example`의 5개 값을 입력 후 **Deploy** 클릭
4. **Domains**에 구매하신 도메인(`veryverykim.com` 및 와일드카드 `*.veryverykim.com`) 연결
