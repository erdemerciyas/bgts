/**
 * BGTS'de Hayat etkinlikleri. Metinler sözlükte (`life.items.<slug>`), görseller
 * /public/images/life/<slug>.webp (banner + kart) ve <slug>-1..n.webp (galeri) altındadır.
 * Sözlükte `videoTitle` varsa detay sayfasında <slug>.mp4 (kapak: <slug>-video.webp) gösterilir.
 * Yeni etkinlik: buraya, iki sözlüğe, ROUTE_MAP'e ve sitemap'e eklenir.
 */
const DEFAULT_GALLERY = ["col-span-2 row-span-2", "col-span-2", "", ""];

export const LIFE_ITEMS = [
    {
        slug: "rowing-team",
        accent: "bg-life-blue",
        tone: "bg-[#0B2547]",
        // Takım fotoğrafı kırpılmasın diye kendi oranında kartın üstüne oturur; altı metin alanıdır.
        card: "@3xl:col-span-2 @3xl:row-span-2",
        cardImage: "aspect-[769/328] [mask-image:linear-gradient(to_bottom,black_65%,transparent)]",
        galleryCols: "md:grid-cols-12",
        gallery: [
            "row-span-3 md:col-span-3 md:row-span-2",
            "md:col-span-4",
            "md:col-span-5",
            "md:col-span-3",
            "col-span-2 md:col-span-6",
        ],
    },
    {
        slug: "hiking-club",
        accent: "bg-life-green",
        tone: "bg-[#131F14]",
        card: "@3xl:col-span-2",
        cardImage: "h-full",
        galleryCols: "md:grid-cols-4",
        gallery: DEFAULT_GALLERY,
    },
    {
        slug: "digital-exhibition",
        accent: "bg-life-purple",
        tone: "bg-[#0A0A20]",
        card: "",
        cardImage: "h-full",
        galleryCols: "md:grid-cols-4",
        gallery: DEFAULT_GALLERY,
    },
    {
        slug: "other-events",
        accent: "bg-life-yellow",
        tone: "bg-[#1C1F17]",
        card: "",
        cardImage: "h-full",
        galleryCols: "md:grid-cols-4",
        gallery: DEFAULT_GALLERY,
    },
] as const;

export type LifeSlug = (typeof LIFE_ITEMS)[number]["slug"];

export const lifeImage = (name: string) => `/images/life/${name}.webp`;
export const lifeVideo = (name: string) => `/images/life/${name}.mp4`;
