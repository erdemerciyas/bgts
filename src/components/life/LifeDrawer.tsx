"use client"

import { useRef, type MouseEvent, type ReactNode } from "react"
import { ArrowUpRight, X } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = { label: string; closeLabel: string; children: ReactNode }

const TAB =
    "flex w-9 cursor-pointer flex-col items-center gap-3 rounded-l-2xl bg-life-tab py-5 text-corporate-dark shadow-[0_6px_24px_rgba(10,22,40,0.18)] focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-corporate-dark md:w-14 md:gap-4 md:rounded-l-[20px] md:py-8"

/**
 * Sağ kenardaki "BGTS'de Hayat!" kulakçığı ve açtığı, içeriği kadar yüksek blok panel. Yerel <dialog> odak yönetimini,
 * Esc'yi ve arka planın etkisizleşmesini kendisi sağlar; açılış/kapanış yalnızca CSS'tir.
 */
export default function LifeDrawer({ label, closeLabel, children }: Props) {
    const ref = useRef<HTMLDialogElement>(null)

    const open = () => ref.current?.showModal()
    const close = () => ref.current?.close()

    // Boşluğa (backdrop) ya da bir etkinlik bağlantısına tıklanınca kanat kapanır.
    const onClick = (e: MouseEvent<HTMLDialogElement>) => {
        if (e.target === e.currentTarget || (e.target as Element).closest("a")) close()
    }

    const tabContent = (
        <>
            <ArrowUpRight className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" />
            <span className="rotate-180 text-sm font-bold whitespace-nowrap [writing-mode:vertical-rl] md:text-xl">
                {label}
            </span>
        </>
    )

    return (
        <>
            <button
                type="button"
                onClick={open}
                aria-haspopup="dialog"
                className={cn(
                    TAB,
                    // Sayfa içerikleri ve başlığın (z-50) üstünde, mobil menü ve aramanın altında.
                    "fixed top-1/2 right-0 z-[55] -translate-y-1/2 transition-[width] duration-300 motion-reduce:transition-none md:hover:w-16"
                )}
            >
                {tabContent}
            </button>
            <dialog
                ref={ref}
                aria-label={label}
                onClick={onClick}
                className="fixed inset-y-0 right-0 left-auto m-0 my-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100vw-1.5rem)] max-w-none translate-x-full overflow-visible bg-transparent transition-[translate,display,overlay] transition-discrete duration-300 ease-out backdrop:bg-corporate-dark/60 open:translate-x-0 motion-reduce:transition-none md:w-[min(960px,calc(100vw-5rem))] starting:open:translate-x-full"
            >
                <div className="max-h-[inherit] overflow-y-auto overscroll-contain rounded-l-3xl bg-white shadow-2xl">
                    <button
                        type="button"
                        onClick={close}
                        aria-label={closeLabel}
                        className="absolute top-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-corporate-dark/70 text-white transition-colors hover:bg-corporate-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                    {children}
                </div>
                {/* Kulakçık kanatla birlikte kayar; klavye için kapatma düğmesi yeterli. */}
                <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={close}
                    className={cn(TAB, "absolute top-1/2 right-full -translate-y-1/2 max-md:hidden")}
                >
                    {tabContent}
                </button>
            </dialog>
        </>
    )
}
