import Image from "next/image"
import Link from "next/link"
import { ArrowRight, CalendarDays } from "lucide-react"
import { Heading } from "@/components/ui/Typography"
import { LIFE_ITEMS, lifeImage, type LifeSlug } from "@/data/life"
import { withBasePath } from "@/lib/base-path"
import { localizedPathForLang } from "@/lib/routes"
import { cn } from "@/lib/utils"

type Props = {
    lang: string
    items: Record<LifeSlug, { title: string; date: string; event: string }>
    headingAs: "h2" | "h3"
    /** Kanattaki küçük kartlar */
    compact?: boolean
}

/** Etkinlik kartları. Kırılımlar kapsayıcı genişliğine göredir; sayfada ve kanatta aynı çalışır. */
export default function LifeBento({ lang, items, headingAs, compact }: Props) {
    return (
        <div className="@container">
            <ul
                className={cn(
                    "grid @xl:grid-cols-2 @3xl:grid-cols-4",
                    compact ? "auto-rows-[168px] gap-3" : "auto-rows-[260px] gap-4 @3xl:auto-rows-[220px]"
                )}
            >
                {LIFE_ITEMS.map(({ slug, card, cardImage }) => {
                    const { title, date, event } = items[slug]
                    const large = slug === "rowing-team"
                    return (
                        <li key={slug} className={card}>
                            <Link
                                href={localizedPathForLang(lang, `/life-at-bgts/${slug}`)}
                                className={cn(
                                    "group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-corporate-dark text-white shadow-sm transition-shadow duration-300 hover:shadow-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-corporate-secondary",
                                    compact ? "p-4" : "p-5 @3xl:p-6"
                                )}
                            >
                                <div className={cn("absolute inset-x-0 top-0 -z-10 overflow-hidden", cardImage)}>
                                    <Image
                                        src={withBasePath(lifeImage(slug))}
                                        alt=""
                                        fill
                                        sizes="(min-width: 1024px) 50vw, 100vw"
                                        className="object-cover object-[50%_25%] transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                    />
                                </div>
                                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-corporate-dark/95 from-15% via-corporate-dark/70 via-50% to-transparent to-85%" />
                                <Heading
                                    variant="h3"
                                    as={headingAs}
                                    className={cn(
                                        "flex items-center gap-3 text-white",
                                        compact && "gap-2 text-lg md:text-lg",
                                        large && (compact ? "@3xl:text-2xl" : "@3xl:text-4xl")
                                    )}
                                >
                                    {title}
                                    <ArrowRight
                                        className={cn(
                                            "shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none",
                                            compact ? "h-5 w-5" : "h-6 w-6"
                                        )}
                                        aria-hidden="true"
                                    />
                                </Heading>
                                <div className={cn("rounded-full bg-life-blue", compact ? "mt-2 h-0.5 w-12" : "mt-3 h-1 w-16")} />
                                <div className={cn("flex flex-wrap items-center gap-x-4 text-sm", compact ? "mt-2" : "mt-3 gap-y-1")}>
                                    <span className="flex items-center gap-2 font-medium">
                                        <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                                        {date}
                                    </span>
                                    <span className="text-white/90">{event}</span>
                                </div>
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
