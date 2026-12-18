"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Bot, MessageSquarePlus, Plus, SendHorizontal, Ticket, X } from "lucide-react";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";
import { useTypewriter } from "./useTypewriter";

type ChatState = "collecting" | "confirming" | "submitted" | "blocked" | "expired";
type BotConfig = { greeting: Record<string, string>; default_language: string; max_message_chars: number };
type BotReply = { reply?: string; state?: ChatState; ticket_id?: string | null };
type Message = { id: number; role: "user" | "bot" | "error"; text: string };
type ChatData = { token: string | null; messages: Message[]; state: ChatState; ticketId: string | null };

export type InquiryWidgetProps = {
    lang: "tr" | "en";
    dict: {
        launcher: string; title: string; subtitle: string; close: string; newChat: string; confirmNewChat: string;
        placeholder: string; send: string; composerHint: string; typing: string; submitted: string; blocked: string;
        networkError: string; unavailable: string; retry: string;
    };
};

const STORAGE_KEY = "bgts.inquiry.v1";
const fresh = (): ChatData => ({ token: null, messages: [], state: "collecting", ticketId: null });
const api = (path: string) => withBasePath(`/tr/api/inquiry${path}`);

/** İstek gövdesini okur; botun hata yanıtları da (400/401/409/429/503) ziyaretçiye gösterilecek bir `reply` taşır. */
async function call<T>(path: string, init?: RequestInit): Promise<{ status: number; body: T | null }> {
    try {
        const res = await fetch(api(path), { cache: "no-store", ...init });
        return { status: res.status, body: (await res.json().catch(() => null)) as T | null };
    } catch {
        return { status: 0, body: null };
    }
}

/**
 * Proje talep botu: inquiry-bot (bitbucket.org/bilgeadamtechnology/inquiry-bot) API'siyle konuşan sohbet penceresi.
 * Bot IP izniyle çalıştığı için tarayıcı bota doğrudan değil, sitenin /tr/api/inquiry/* rotaları üzerinden bağlanır.
 * Akış botun kendi arayüzüyle aynıdır: oturum ilk mesajda açılır, sohbet bu sekmede saklanır, "Yeni sohbet" oturumu bitirir.
 */
export default function InquiryWidget({ lang, dict }: InquiryWidgetProps) {
    const [open, setOpen] = useState(false);
    const [config, setConfig] = useState<BotConfig | null>(null);
    const [configFailed, setConfigFailed] = useState(false);
    // Sohbet yalnızca bu sekmede, sayfa yenilense de korunur. Pencere kapalı başladığı için
    // sunucu ve istemci çıktısı aynıdır.
    const [data, setData] = useState<ChatData>(() => {
        try {
            const saved = typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) : null;
            return saved ? (JSON.parse(saved) as ChatData) : fresh();
        } catch {
            return fresh();
        }
    });
    const [pending, setPending] = useState(false);
    const [draft, setDraft] = useState("");
    // Yalnızca pencere açıkken gelen bot yanıtları yazılarak gösterilir; sayfa yenilenince ya da pencere
    // yeniden açılınca önceki mesajlar tam görünür (repodaki arayüzle aynı).
    const [typedIds, setTypedIds] = useState<Set<number>>(() => new Set());
    const logRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* depolama kapalı */ }
    }, [data]);

    // Pencere ilk açıldığında yüklenir.
    const loadConfig = useCallback(async () => {
        setConfigFailed(false);
        const { status, body } = await call<BotConfig>("/config");
        if (status === 200 && body) setConfig(body);
        else setConfigFailed(true);
    }, []);

    useEffect(() => {
        logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
    }, [data.messages.length, pending, open]);

    // Metin alanı içeriğiyle birlikte büyür (CSS max-height'a kadar).
    useEffect(() => {
        const el = inputRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
    }, [draft, open]);

    const ended = data.state === "blocked" || data.state === "expired";
    const maxChars = config?.max_message_chars ?? 1000;
    const tooLong = draft.length > maxChars;
    const greeting = config ? (config.greeting[lang] ?? config.greeting[config.default_language]) : null;

    const send = async (text: string) => {
        setPending(true);
        setData((d) => ({ ...d, messages: [...d.messages, { id: Date.now(), role: "user", text }] }));

        let token = data.token;
        let result: { status: number; body: BotReply | null } = { status: 0, body: null };
        if (!token) {
            const opened = await call<BotReply & { session_token?: string }>("/session", { method: "POST" });
            token = opened.body?.session_token ?? null;
            if (token) {
                const t = token;
                setData((d) => ({ ...d, token: t }));
            }
            result = opened;
        }
        if (token) {
            result = await call<BotReply>("/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ message: text }),
            });
        }

        const { status, body } = result;
        const replyId = Date.now() + 1;
        const role: Message["role"] = body?.reply && status < 500 ? "bot" : "error";
        if (role === "bot") setTypedIds((s) => new Set(s).add(replyId));
        setData((d) => {
            // 409: önceki mesaj hâlâ işleniyor; sohbetin durumu hakkında bilgi vermez.
            const state = status === 409 ? d.state : (body?.state ?? d.state);
            return {
                // Bot bu oturumu artık tanımıyor: "Yeni sohbet" temiz başlasın.
                token: state === "expired" ? null : (token ?? d.token),
                messages: [
                    ...d.messages,
                    { id: replyId, role, text: body?.reply ?? dict.networkError },
                ],
                state,
                ticketId: body?.ticket_id ?? d.ticketId,
            };
        });
        setPending(false);
        inputRef.current?.focus({ preventScroll: true });
    };

    const close = () => {
        setOpen(false);
        setTypedIds(new Set());
    };

    const submit = (e?: FormEvent) => {
        e?.preventDefault();
        const text = draft.trim();
        if (!text || pending || ended || tooLong || !config) return;
        setDraft("");
        void send(text);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
        }
    };

    const newChat = () => {
        if (data.messages.length > 0 && !window.confirm(dict.confirmNewChat)) return;
        if (data.token) {
            void call("/session", { method: "DELETE", headers: { Authorization: `Bearer ${data.token}` } });
        }
        setData(fresh());
        setDraft("");
        inputRef.current?.focus({ preventScroll: true });
    };

    return (
        <div className="fixed bottom-4 right-4 z-[9990] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
            {open && (
                <section
                    aria-label={dict.title}
                    className="flex h-[min(640px,calc(100dvh-6.5rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/10"
                >
                    <header className="flex items-center gap-3 bg-corporate-secondary px-4 py-3 text-white">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
                            <Bot className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold">{dict.title}</div>
                            <div className="truncate text-xs text-white/75">{dict.subtitle}</div>
                        </div>
                        <button
                            type="button"
                            onClick={newChat}
                            title={dict.newChat}
                            aria-label={dict.newChat}
                            className="rounded-full p-2 transition hover:bg-white/15"
                        >
                            <Plus className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={close}
                            aria-label={dict.close}
                            className="rounded-full p-2 transition hover:bg-white/15"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </header>

                    <div ref={logRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4">
                        {configFailed ? (
                            <div className="rounded-xl bg-amber-50 px-3 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
                                <p>{dict.unavailable}</p>
                                <button type="button" onClick={() => void loadConfig()} className="mt-2 font-semibold underline">
                                    {dict.retry}
                                </button>
                            </div>
                        ) : (
                            greeting && <Bubble role="bot" text={greeting} />
                        )}
                        {data.messages.map((m) => (
                            <Bubble key={m.id} role={m.role} text={m.text} typed={typedIds.has(m.id)} />
                        ))}
                        {pending && (
                            <div className="flex" aria-label={dict.typing}>
                                <span className="flex gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm ring-1 ring-black/5">
                                    {[0, 150, 300].map((delay) => (
                                        <span
                                            key={delay}
                                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400"
                                            style={{ animationDelay: `${delay}ms` }}
                                        />
                                    ))}
                                </span>
                            </div>
                        )}
                    </div>

                    {data.state === "submitted" && data.ticketId && (
                        <div className="flex items-center gap-2 border-t border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900">
                            <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>
                                {dict.submitted} · <strong className="font-mono">{data.ticketId}</strong>
                            </span>
                        </div>
                    )}
                    {ended && (
                        <div className="border-t border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">{dict.blocked}</div>
                    )}

                    <form onSubmit={submit} className="border-t border-slate-200 px-3 pb-2 pt-3">
                        <div className="flex items-end gap-2">
                            <textarea
                                ref={inputRef}
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                onKeyDown={onKeyDown}
                                placeholder={dict.placeholder}
                                aria-label={dict.placeholder}
                                rows={1}
                                disabled={ended || !config}
                                className="max-h-40 min-h-10 flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-corporate-secondary disabled:bg-slate-100"
                            />
                            <button
                                type="submit"
                                aria-label={dict.send}
                                disabled={!draft.trim() || pending || ended || tooLong || !config}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-corporate-secondary text-white transition hover:bg-corporate-dark disabled:opacity-40"
                            >
                                <SendHorizontal className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="mt-1 flex justify-between px-1 text-[11px] text-slate-500">
                            <span className="hidden sm:inline">{dict.composerHint}</span>
                            <span className={cn("ml-auto", tooLong && "font-semibold text-red-600")}>
                                {draft.length}/{maxChars}
                            </span>
                        </div>
                    </form>
                </section>
            )}
            <button
                type="button"
                onClick={() => {
                    if (open) return close();
                    if (!config) void loadConfig();
                    setOpen(true);
                }}
                aria-expanded={open}
                aria-label={open ? dict.close : dict.launcher}
                className="flex h-14 items-center gap-2 rounded-full bg-corporate-secondary px-4 text-white shadow-lg transition hover:bg-corporate-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corporate-accent"
            >
                {open ? <X className="h-6 w-6" /> : <MessageSquarePlus className="h-6 w-6" />}
                {!open && <span className="hidden text-sm font-semibold sm:inline">{dict.launcher}</span>}
            </button>
        </div>
    );
}

function Bubble({ role, text, typed = false }: { role: Message["role"]; text: string; typed?: boolean }) {
    const { animated, shown, done, finish } = useTypewriter(text, typed);
    // Tıklama kalanını hemen gösterir; metin seçimini bitiren tıklama hariç (ziyaretçi kopyalıyordur).
    const skip = () => {
        if (!window.getSelection()?.toString()) finish();
    };
    return (
        <div className={cn("flex", role === "user" && "justify-end")}>
            <div
                onClick={animated && !done ? skip : undefined}
                className={cn(
                    "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    role === "user" && "rounded-br-sm bg-corporate-secondary text-white",
                    role === "bot" && "rounded-bl-sm bg-white text-slate-800 shadow-sm ring-1 ring-black/5",
                    role === "error" && "rounded-bl-sm bg-red-50 text-red-800 ring-1 ring-red-200",
                )}
            >
                {animated ? (
                    // Yazılmamış kısım yerinde ama görünmez: balon baştan son boyutunda olur. Ekran okuyucu
                    // metni bir kez, tam okur; hareket eden kısım ondan gizlidir.
                    <>
                        <span className="sr-only">{text}</span>
                        <span aria-hidden="true">
                            {text.slice(0, shown)}
                            <span className="invisible">{text.slice(shown)}</span>
                        </span>
                    </>
                ) : (
                    text
                )}
            </div>
        </div>
    );
}
