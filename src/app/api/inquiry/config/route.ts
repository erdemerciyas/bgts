import { forwardToBot } from "@/lib/inquiry/bot";

// Botun adı, karşılama mesajı ve mesaj sınırı (botun YAML'ından).
export async function GET(request: Request) {
    return forwardToBot(request, "/api/config");
}
