import { forwardToBot } from "@/lib/inquiry/bot";

// Yeni sohbet: bot bir oturum anahtarı döndürür; tarayıcı bunu /chat isteklerinde Bearer olarak gönderir.
export async function POST(request: Request) {
    return forwardToBot(request, "/session", { method: "POST" });
}

// Sohbeti bitirir; bot oturumun hafızasını siler.
export async function DELETE(request: Request) {
    return forwardToBot(request, "/session", { method: "DELETE" });
}
