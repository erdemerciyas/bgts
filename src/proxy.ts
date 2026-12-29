import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { i18n } from './i18n-config';
import { resolveTrLegacyRedirect, resolveEngLegacyRedirect, resolveTrRewrite, getObsoleteRedirectTarget, getInternalPath, localizedHref } from './lib/routes';
import { pathnameHasLocale, stripBasePath, stripLocalePrefix, withBasePath } from './lib/base-path';
import type { Locale } from './i18n-config';

// === RATE LIMITING LOGIC ===
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMITS: Record<string, { windowMs: number; maxRequests: number }> = {
  '/api/contact': { windowMs: 60_000, maxRequests: 5 },
  '/api/scholarship': { windowMs: 60_000, maxRequests: 3 },
  '/api/league/send-code': { windowMs: 60_000, maxRequests: 5 },
  '/api/league/verify': { windowMs: 60_000, maxRequests: 10 },
  '/api/league/submit': { windowMs: 60_000, maxRequests: 10 },
  // Talep botu: botun kendi sınırlarıyla aynı (10/dk)
  '/api/inquiry/session': { windowMs: 60_000, maxRequests: 10 },
  '/api/inquiry/chat': { windowMs: 60_000, maxRequests: 10 },
};

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

function isRateLimited(key: string, windowMs: number, maxRequests: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return false;
  }

  entry.count++;
  return entry.count > maxRequests;
}

// Periodically clean up expired entries to prevent memory leaks
if (typeof globalThis !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitMap) {
      if (now > entry.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }, 60_000);
}

// === BURS YÖNETİMİ — HTTP Basic Auth ===
// Panel sayfası dil önekli adreslerden (/tr/…, /tr/en/…) iç rotaya (/burs-yonetim) rewrite edilir.
const ADMIN_PAGE = '/burs-yonetim';
const ADMIN_PAGE_URLS = ['/tr/burs-yonetim', '/tr/en/burs-yonetim'];
const ADMIN_PATHS = [...ADMIN_PAGE_URLS, '/api/scholarship/export'];

const matchesPath = (pathname: string, p: string) => pathname === p || pathname.startsWith(`${p}/`);

function isAdminPath(pathname: string): boolean {
  return ADMIN_PATHS.some((p) => matchesPath(pathname, p));
}

function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function isAdminAuthorized(request: NextRequest): boolean {
  const user = process.env.SCHOLARSHIP_ADMIN_USER;
  const password = process.env.SCHOLARSHIP_ADMIN_PASSWORD;
  if (!user || !password) return false;

  const header = request.headers.get('authorization') ?? '';
  if (!header.startsWith('Basic ')) return false;
  try {
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
    const sep = decoded.indexOf(':');
    if (sep < 0) return false;
    return safeEqual(decoded.slice(0, sep), user) && safeEqual(decoded.slice(sep + 1), password);
  } catch {
    return false;
  }
}

// === I18N LOCALE — her zaman varsayılan dil (tr) kullan, tarayıcı diline bakma ===

function nextWithPathname(request: NextRequest, pathname: string): NextResponse {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);
  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

function rewriteWithPathname(
  request: NextRequest,
  pathname: string,
  rewriteUrl: URL
): NextResponse {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);
  return NextResponse.rewrite(rewriteUrl, {
    request: { headers: requestHeaders },
  });
}

export function proxy(request: NextRequest) {
  const rawPathname = stripBasePath(request.nextUrl.pathname);
  // Yalnızca ayrı oyun sunucusu kendi /tombala yolunu kullanır.
  // Önizleme de diğer sayfalar gibi varsayılan dil yönlendirmesinden geçer.
  if (process.env.TOMBALA_ORIGIN && matchesPath(rawPathname, '/tombala')) return NextResponse.next();
  // Canlı alan adında (bgts.com) yalnızca /tr/* bu uygulamaya yönleniyor; kök /api/* WordPress'e düşüyor.
  // Bu yüzden istemci API çağrıları /tr/api/* ile yapılır ve burada /api/*'ye rewrite edilir.
  const isApiAlias = rawPathname.startsWith('/tr/api/');
  const pathname = isApiAlias ? rawPathname.slice(3) : rawPathname;
  const passThrough = () => {
    if (!isApiAlias) return NextResponse.next();
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = withBasePath(pathname);
    return NextResponse.rewrite(rewriteUrl);
  };

  // 0. Burs yönetimi: yetkisizse 401, yetkiliyse locale yönlendirmesi yapmadan geçir
  if (matchesPath(pathname, ADMIN_PAGE)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = withBasePath(`/tr${pathname}`);
    return NextResponse.redirect(redirectUrl, 308);
  }
  if (isAdminPath(pathname)) {
    if (!isAdminAuthorized(request)) {
      return new NextResponse('Yetkisiz erişim.', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="BGTS Burs", charset="UTF-8"', 'Cache-Control': 'no-store' },
      });
    }
    const pageUrl = ADMIN_PAGE_URLS.find((p) => matchesPath(pathname, p));
    if (pageUrl) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = withBasePath(ADMIN_PAGE + pathname.slice(pageUrl.length));
      return NextResponse.rewrite(rewriteUrl);
    }
    return passThrough();
  }

  // 1. API Rotaları için Rate Limiting Kontrolü
  if (pathname.startsWith('/api/') && request.method === 'POST') {
    const matchedRoute = Object.keys(RATE_LIMITS).find((route) =>
      pathname.startsWith(route)
    );

    if (matchedRoute) {
      const { windowMs, maxRequests } = RATE_LIMITS[matchedRoute];
      const ip = getClientIp(request);
      const key = `${ip}:${matchedRoute}`;

      if (isRateLimited(key, windowMs, maxRequests)) {
        return NextResponse.json(
          { error: 'Çok fazla istek gönderildi. Lütfen bir süre bekleyin.' },
          { status: 429 }
        );
      }
    }
    return passThrough(); // API rotalarında locale kontrolü yapma
  }

  // API veya izole edilmiş public rotalar için atla
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.match(/\.(png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)$/)
  ) {
    return passThrough();
  }

  // Legacy /en/ ve /eng/ → /tr/en/ (301)
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const rest = pathname === '/en' ? '' : pathname.slice(3);
    return NextResponse.redirect(
      new URL(withBasePath(`/tr/en${rest}`), request.url),
      301
    );
  }

  if (pathname === '/eng' || pathname.startsWith('/eng/')) {
    const rest = pathname === '/eng' ? '' : pathname.slice(4);
    return NextResponse.redirect(
      new URL(withBasePath(`/tr/en${rest}`), request.url),
      301
    );
  }

  // 2. Locale Routing — /tr veya /tr/en prefix'i yoksa varsayılan dile yönlendir
  if (!pathnameHasLocale(pathname)) {
    return NextResponse.redirect(
      new URL(
        withBasePath(
          `/${i18n.defaultLocale}${pathname.startsWith('/') ? '' : '/'}${pathname}`
        ),
        request.url
      )
    );
  }

  const { locale, urlPath } = stripLocalePrefix(pathname);

  const obsoleteTarget = getObsoleteRedirectTarget(urlPath);
  if (obsoleteTarget) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = withBasePath(localizedHref(locale as Locale, obsoleteTarget));
    return NextResponse.redirect(redirectUrl, 301);
  }

  if (locale === 'eng') {
    const engLegacyTarget = resolveEngLegacyRedirect(urlPath);
    if (engLegacyTarget && engLegacyTarget !== urlPath) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = withBasePath(`/tr/en${engLegacyTarget}`);
      return NextResponse.redirect(redirectUrl, 301);
    }

    const internalPath = getInternalPath('eng', urlPath) ?? (urlPath === '/' ? '' : urlPath);
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = withBasePath(`/eng${internalPath === '/' ? '' : internalPath}`);
    return rewriteWithPathname(request, pathname, rewriteUrl);
  }

  if (locale === 'tr') {
    const legacyTarget = resolveTrLegacyRedirect(urlPath);
    if (legacyTarget && legacyTarget !== urlPath) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = withBasePath(`/tr${legacyTarget}`);
      return NextResponse.redirect(redirectUrl, 301);
    }

    const internalPath = resolveTrRewrite(urlPath);
    if (internalPath && internalPath !== urlPath) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = withBasePath(`/tr${internalPath}`);
      return rewriteWithPathname(request, pathname, rewriteUrl);
    }
  }

  return nextWithPathname(request, pathname);
}

export const config = {
  // Yalnızca i18n veya api içeren yollarda regex kurallarını çalıştırır
  // Statik dosyaları dışarıda tutar (kapsamlı matcher)
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4)$).*)'],
};
