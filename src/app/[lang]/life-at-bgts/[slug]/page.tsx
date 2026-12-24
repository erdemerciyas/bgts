import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react"
import LifeHero from "@/components/life/LifeHero"
import { Container } from "@/components/ui/Container"
import { Section } from "@/components/ui/Section"
import { Heading, Text } from "@/components/ui/Typography"
import { LIFE_ITEMS, lifeImage, lifeVideo } from "@/data/life"
import { getDictionary } from "@/get-dictionary"
import type { Locale } from "@/i18n-config"
import { withBasePath } from "@/lib/base-path"
import { localizedPathForLang } from "@/lib/routes"
import { buildAlternates, buildOgUrl } from "@/lib/seo"
import { cn } from "@/lib/utils"

type Props = { params: Promise<{ lang: string; slug: string }> }

const PAGER_LINK =
    "group flex min-h-11 items-center gap-3 rounded-lg text-corporate-dark transition-colors hover:text-corporate-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-corporate-secondary"

export function generateStaticParams() {
    return LIFE_ITEMS.map(({ slug }) => ({ slug }))
}

async function load(params: Props["params"]) {
    const { lang, slug } = await params
    const item = LIFE_ITEMS.find((i) => i.slug === slug)
    if (!item) notFound()
    const { life } = await getDictionary(lang as Locale)
    return { lang, item, life, copy: life.items[item.slug] }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { lang, item, copy } = await load(params)
    const path = `/life-at-bgts/${item.slug}`
    const title = `${copy.title} | BGTS`
    const description = copy.text
    return {
        title,
        description,
        alternates: buildAlternates(path, lang as Locale),
        openGraph: { title, description, url: buildOgUrl(path, lang as Locale) },
    }
}

export default async function LifeDetailPage({ params }: Props) {
    const { lang, item, life, copy } = await load(params)
    const index = LIFE_ITEMS.indexOf(item)
    const count = LIFE_ITEMS.length
    // Son etkinlikten sonra başa döner.
    const prev = LIFE_ITEMS[(index - 1 + count) % count].slug
    const next = LIFE_ITEMS[(index + 1) % count].slug
    const href = (slug: string) => localizedPathForLang(lang, `/life-at-bgts/${slug}`)
    return (
        <>
            <LifeHero
                title={copy.title}
                tagline={copy.tagline}
                image={item.slug}
                accent={item.accent}
                tone={item.tone}
                back={{ href: localizedPathForLang(lang, "/life-at-bgts"), label: life.title }}
            />
            <Section>
                <Container className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)] lg:gap-10">
                    <div>
                        <Heading variant="h2" className="text-balance">
                            {copy.heading}
                        </Heading>
                        <Text variant="bodyLg" className="mt-5">
                            {copy.text}
                        </Text>
                    </div>
                    <div className={cn("grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:gap-4", item.galleryCols)}>
                        {item.gallery.map((span, i) => (
                            <div key={i} className={cn("relative overflow-hidden rounded-2xl bg-corporate-surface", span)}>
                                <Image
                                    src={withBasePath(lifeImage(`${item.slug}-${i + 1}`))}
                                    alt={copy.alts[i]}
                                    fill
                                    sizes="(min-width: 1024px) 35vw, 100vw"
                                    className="object-cover"
                                />
                            </div>
                        ))}
                    </div>
                </Container>
                {"videoTitle" in copy && (
                    <Container className="mt-12 md:mt-16">
                        <Heading variant="h3" className="mb-5">
                            {copy.videoTitle}
                        </Heading>
                        <video
                            controls
                            playsInline
                            preload="none"
                            poster={withBasePath(lifeImage(`${item.slug}-video`))}
                            src={withBasePath(lifeVideo(item.slug))}
                            aria-label={copy.videoTitle}
                            className="aspect-video w-full rounded-2xl bg-corporate-dark object-cover"
                        />
                    </Container>
                )}
                <Container className="mt-12 md:mt-16">
                    <nav
                        aria-label={life.title}
                        className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-t border-border pt-6"
                    >
                        <Link href={href(prev)} rel="prev" className={cn(PAGER_LINK, "justify-self-start")}>
                            <ArrowLeft className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                            <span>
                                <span className="block text-sm text-text-secondary">{life.prev}</span>
                                <span className="block font-heading font-semibold">{life.items[prev].title}</span>
                            </span>
                        </Link>
                        <Link
                            href={localizedPathForLang(lang, "/life-at-bgts")}
                            aria-label={life.all}
                            title={life.all}
                            className={cn(PAGER_LINK, "h-11 w-11 justify-center border border-border")}
                        >
                            <LayoutGrid className="h-5 w-5" aria-hidden="true" />
                        </Link>
                        <Link href={href(next)} rel="next" className={cn(PAGER_LINK, "justify-self-end text-right")}>
                            <span>
                                <span className="block text-sm text-text-secondary">{life.next}</span>
                                <span className="block font-heading font-semibold">{life.items[next].title}</span>
                            </span>
                            <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                        </Link>
                    </nav>
                </Container>
            </Section>
        </>
    )
}
