import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Container } from "@/components/ui/Container"
import { Heading, Text } from "@/components/ui/Typography"
import { lifeImage } from "@/data/life"
import { withBasePath } from "@/lib/base-path"
import { cn } from "@/lib/utils"

type Props = {
    title: string
    tagline?: string
    image?: string
    accent?: string
    tone?: string
    back?: { href: string; label: string }
    as?: "h1" | "h2"
    /** Kanattaki alçak banner */
    compact?: boolean
}

/** Solda başlık, sağda zemine eriyerek karışan fotoğraf. Hem sayfalarda hem kanatta kullanılır. */
export default function LifeHero({
    title,
    tagline,
    image = "hero",
    accent = "bg-life-blue",
    tone = "bg-[#04204A]",
    back,
    as = "h1",
    compact,
}: Props) {
    return (
        <div className={cn("relative isolate flex min-h-60 items-center overflow-hidden text-white md:min-h-80", tone, compact && "min-h-36 md:min-h-44")}>
            <div className="absolute inset-y-0 right-0 -z-10 w-full opacity-45 [mask-image:linear-gradient(to_right,transparent,black_60%)] md:w-[62%] md:opacity-100 md:[mask-image:linear-gradient(to_right,transparent,black_35%)]">
                <Image
                    src={withBasePath(lifeImage(image))}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 62vw, 100vw"
                    className="object-cover object-[50%_25%]"
                    priority={as === "h1"}
                />
            </div>
            <Container className={compact ? "px-5 py-6 md:px-6" : "py-12"}>
                {back && (
                    <Link
                        href={back.href}
                        className="mb-6 inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        {back.label}
                    </Link>
                )}
                <Heading variant="h1" as={as} className={cn("text-white", compact ? "md:text-4xl" : "md:text-6xl")}>
                    {title}
                </Heading>
                {tagline && (
                    <Text variant="bodyLg" className={cn("text-white", compact ? "mt-1 text-base" : "mt-3 md:text-xl")}>
                        {tagline}
                    </Text>
                )}
                <div className={cn("rounded-full", compact ? "mt-4 h-1 w-14" : "mt-6 h-1.5 w-20", accent)} />
            </Container>
        </div>
    )
}
