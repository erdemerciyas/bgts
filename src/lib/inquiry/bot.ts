// Proje talep botu (inquiry-bot) API'sine sunucu tarafından bağlanır.
// Bot IP izniyle çalışır: yalnızca bu sitenin sunucusu erişebilir, ziyaretçinin tarayıcısı değil.
// Tarayıcı /tr/api/inquiry/* rotalarını çağırır; bu rotalar isteği buradan bota iletir.
import { NextResponse } from "next/server";

const TIMEOUT_MS = 60_000;

export function inquiryBotUrl(): string | null {
    const url = process.env.INQUIRY_BOT_API_URL?.trim();
    return url ? url.replace(/\/+$/, "") : null;
}

// Bot, istek sınırını ziyaretçi IP'sine göre sayar; tüm istekler bu sunucudan gittiği için
// gerçek IP X-Forwarded-For ile iletilir.
function clientIp(request: Request): string | null {
    return (
        request.headers.get("cf-connecting-ip") ||
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip") ||
        null
    );
}

/** İsteği botun `path` adresine iletir; botun durum kodunu ve JSON gövdesini olduğu gibi döndürür. */
export async function forwardToBot(
    request: Request,
    path: "/api/config" | "/session" | "/chat",
    init: { method: "GET" | "POST" | "DELETE"; body?: unknown } = { method: "GET" },
): Promise<NextResponse> {
    const base = inquiryBotUrl();
    if (!base) return NextResponse.json(null, { status: 503 });

    const headers = new Headers({ Accept: "application/json" });
    const auth = request.headers.get("authorization");
    if (auth?.startsWith("Bearer ")) headers.set("Authorization", auth);
    const ip = clientIp(request);
    if (ip) headers.set("X-Forwarded-For", ip);
    if (init.body !== undefined) headers.set("Content-Type", "application/json");

    try {
        const res = await fetch(`${base}${path}`, {
            method: init.method,
            headers,
            body: init.body === undefined ? undefined : JSON.stringify(init.body),
            cache: "no-store",
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (res.status === 204) return new NextResponse(null, { status: 204 });
        const body = await res.json().catch(() => null);
        return NextResponse.json(body, { status: res.status, headers: { "Cache-Control": "no-store" } });
    } catch (err) {
        console.error("[inquiry-bot] Bota ulaşılamadı:", path, err instanceof Error ? err.message : err);
        return NextResponse.json(null, { status: 502 });
    }
}
