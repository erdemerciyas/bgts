import Hero from "@/components/ui/Hero"
import { ServiceStructuredData } from "@/components/seo/StructuredData"
import { localizedPathForLang } from "@/lib/routes"
import type { Locale } from "@/i18n-config"
import ManagedServicesClient from "../managed-services/ManagedServicesClient"
import { getDictionary } from "@/get-dictionary"

export default async function DevOpsCloudPage(props: { params: Promise<{ lang: Locale }> }) {
    const params = await props.params;
    const lang = params.lang;
    const dict = await getDictionary(lang);
    const pillars = dict.services.managedServices.pillars.filter((p) => p.id === "devops");
    const title = dict.home.servicesSummary.sections[1].title;
    const description = (pillars[0] as { description?: string } | undefined)?.description ?? "";

    return (
        <>
            <ServiceStructuredData
                name={title}
                description={description}
                url={localizedPathForLang(lang, '/services/devops-cloud')}
            />
            <Hero
                title={title}
                subtitle={description}
                layout="simple"
                backgroundImage="/images/headers/yonetilen-bulut-hizmetleri.jpg"
                align="center"
            />

            <ManagedServicesClient pillars={pillars} />
        </>
    )
}
