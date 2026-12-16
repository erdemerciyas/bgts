import { NextResponse } from "next/server";
import { z } from "zod";
import { forwardToBot } from "@/lib/inquiry/bot";

// Asıl uzunluk ve içerik kontrolleri bottadır (400 ile okunabilir bir yanıt döner); burada yalnızca biçim.
const chatSchema = z.object({ message: z.string().min(1).max(4000) }).strict();

export async function POST(request: Request) {
    const result = chatSchema.safeParse(await request.json().catch(() => null));
    if (!result.success) return NextResponse.json(null, { status: 400 });
    return forwardToBot(request, "/chat", { method: "POST", body: result.data });
}
