// Botun yeni yanıtını kelime kelime gösterir (inquiry-bot frontend/src/useTypewriter.ts ile aynı davranış).
// Metnin tamamı ilk kelimeden önce gelmiştir: bu yalnızca sunum, akış (streaming) değil.
import { useEffect, useState } from "react";

const WORD_MS = 45; // kısa yanıtlarda hız
const MAX_TOTAL_MS = 1400; // uzun yanıtlar hızlanır; efekt gerçek bir bekleme eklemez
const TICK_MS = 30;

/** `text`in kaçıncı karaktere kadar gösterileceğini ve kalanını hemen gösteren bir fonksiyon döndürür. */
export function useTypewriter(text: string, enabled: boolean) {
    // Balon başına bir kez karar verilir; hareket azaltma tercihi olan ziyaretçide efekt kapalıdır.
    const [active] = useState(
        () =>
            enabled &&
            typeof window !== "undefined" &&
            !(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false),
    );
    const [shown, setShown] = useState(0);
    const [skipped, setSkipped] = useState(false);

    useEffect(() => {
        if (!active || skipped) return;
        // Her kelimenin bittiği karakter (sondaki boşluk dahil).
        const ends = Array.from(text.matchAll(/\S+\s*/g), (m) => (m.index ?? 0) + m[0].length);
        if (ends.length === 0) return;
        const perWord = Math.min(WORD_MS, MAX_TOTAL_MS / ends.length);
        const start = performance.now();
        // Sayaç değil geçen süre: arka plandaki (yavaşlatılmış) sekme geride kalmaz, yetişir.
        const timer = window.setInterval(() => {
            const words = Math.floor((performance.now() - start) / perWord) + 1;
            if (words >= ends.length) {
                setShown(text.length);
                window.clearInterval(timer);
            } else {
                setShown(ends[words - 1]);
            }
        }, TICK_MS);
        return () => window.clearInterval(timer);
    }, [active, skipped, text]);

    const done = !active || skipped || shown >= text.length || !/\S/.test(text);
    return { animated: active, shown: done ? text.length : shown, done, finish: () => setSkipped(true) };
}
