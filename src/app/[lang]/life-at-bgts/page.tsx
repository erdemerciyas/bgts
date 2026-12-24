import type { Metadata } from "next"
import LifeBento from "@/components/life/LifeBento"
import LifeHero from "@/components/life/LifeHero"
import { Container } from "@/components/ui/Container"
import { Section } from "@/components/ui/Section"
import { getDictionary } from "@/get-dictionary"
import type { Locale } from "@/i18n-config"
import { buildAlternates, buildOgUrl } from "@/lib/seo"

const PATH = "/life-at-bgts"

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const locale = (await params).lang as Locale
    const { life } = await getDictionary(locale)
    const title = `${life.title.replace("!", "")} | BGTS`
    const description = life.metaDescription
    return {
        title,
        description,
        alternates: buildAlternates(PATH, locale),
        openGraph: { title, description, url: buildOgUrl(PATH, locale) },
    }
}

export default async function LifePage({ params }: Props) {
    const { lang } = await params
    const { life } = await getDictionary(lang as Locale)
    return (
        <>
            <LifeHero title={life.title} tagline={life.tagline} />
            <Section>
                <Container>
                    <LifeBento lang={lang} items={life.items} headingAs="h2" />
                </Container>
            </Section>
        </>
    )
}
