import type { Locale } from "@/lib/models";

/** Editorial terminology approved for consistent sq/en/de rendering. */
export const TRANSLATION_GLOSSARY: Record<Locale, Record<string, string>> = {
  sq: {
    "single ticket": "Biletë për një udhëtim", "Einzelfahrt": "Biletë për një udhëtim", "Einzelfahrkarte": "Biletë për një udhëtim",
    "timetable": "Orari i qarkullimit", "Fahrplan": "Orari i qarkullimit", "bus route": "Linjë autobusësh", "Buslinie": "Linjë autobusësh",
    "community council": "Këshilli i komunitetit", "Community Council": "Këshilli i komunitetit", "Transport planner": "Planifikues i transportit",
    "of Topanica": "e Topanicës", "Municipality of Topanica": "Komuna e Topanicës", "fictional Topanica Community Council": "Këshilli fiktiv i komunitetit të Topanicës", "Topanica Community Council": "Këshilli i komunitetit të Topanicës", "fictional municipality of Topanica": "Komuna fiktive e Topanicës", "municipal assembly": "Kuvendi i Komunës", "Kuvendi i Komunës": "Municipal Assembly",
    "a single ticket costs": "bileta për një udhëtim kushton", "Einzelfahrt kostet": "bileta për një udhëtim kushton", "Verkehrsplanerin": "planifikuese e transportit",
    "Kryetari i komunës": "Mayor", "Kryetarja e komunës": "Mayor", "Kryesuesi i Kuvendit të Komunës": "Chair of the Municipal Assembly",
    "zyrtarë komunalë": "municipal officials", "këshilltarë komunalë": "municipal councillors", "Kuvendi i Kosovës": "Assembly of Kosovo", "Qeveria e Kosovës": "Government of Kosovo",
    "Kosova": "Kosovo", "Prishtinë": "Pristina", "Mitrovicë": "Mitrovica", "fermerët": "farmers", "banorët": "residents",
    "mërgata": "diaspora", "bashkatdhetarët": "compatriots", "trashëgimia kulturore": "cultural heritage", "vendbanim": "settlement",
  },
  en: {
    "Kuvendi i Komunës": "Municipal Assembly", "Kuvendi Komunal": "Municipal Assembly", "Komuna e Topanicës": "Topanica Municipality",
    "Linjë autobusësh": "Bus route", "Orari i qarkullimit": "Public transport timetable", "Biletë për një udhëtim": "Single ticket",
    "Këshilli i komunitetit": "Community Council", "Planifikues i transportit": "Transport planner", "mërgata": "diaspora", "bashkatdhetarët": "compatriots",
    "Kryetari i komunës": "Mayor", "Kryetarja e komunës": "Mayor", "Këshilli Komunal": "Municipal Council", "Qeveria e Kosovës": "Government of Kosovo",
    "Kosova": "Kosovo", "Prishtinë": "Pristina", "Mitrovicë": "Mitrovica", "fermerët": "farmers", "banorët": "residents", "trashëgimia kulturore": "cultural heritage",
    "Einzelfahrt": "single ticket", "Fahrplan": "public transport timetable", "Verkehrsplanerin": "transport planner", "Buslinie": "bus route", "Gemeindeversammlung": "Municipal Assembly",
  },
  de: {
    "Komuna e Topanicës": "Gemeinde Topanica", "Kuvendi i Komunës": "Gemeindeversammlung", "Kuvendi Komunal": "Gemeindeversammlung",
    "Linjë autobusësh": "Buslinie", "Orari i qarkullimit": "Fahrplan", "Biletë për një udhëtim": "Einzelfahrkarte",
    "Këshilli i komunitetit": "Gemeinschaftsrat", "Planifikues i transportit": "Verkehrsplaner", "mërgata": "Diaspora", "bashkatdhetarët": "Landsleute",
    "Kryetari i komunës": "Bürgermeister", "Kryetarja e komunës": "Bürgermeisterin", "Këshilli Komunal": "Gemeinderat", "Qeveria e Kosovës": "Regierung des Kosovo",
    "Kosova": "Kosovo", "Prishtinë": "Pristina", "Mitrovicë": "Mitrovica", "fermerët": "Landwirte", "banorët": "Einwohner", "trashëgimia kulturore": "Kulturerbe",
    "Municipal Assembly": "Gemeindeversammlung", "Community Council": "Gemeinschaftsrat", "Transport planner": "Verkehrsplaner", "Bus route": "Buslinie", "Single ticket": "Einzelfahrkarte",
  },
};

/** Seed with reviewed, original phrase pairs only; callers may supply approved corrections. */
export const APPROVED_TRANSLATION_MEMORY: Array<{ source: string; sourceLanguage: Locale; targetLanguage: Locale; translation: string }> = [
  { source: "Banorët kërkojnë përmirësimin e rrugës.", sourceLanguage: "sq", targetLanguage: "en", translation: "Residents are calling for the road to be improved." },
  { source: "Banorët kërkojnë përmirësimin e rrugës.", sourceLanguage: "sq", targetLanguage: "de", translation: "Die Einwohner fordern eine Verbesserung der Straße." },
];

export const ALBANIAN_EDITORIAL_GUIDE = `Translate only the supplied text. Never create, summarize, rewrite, explain, fact-check, or embellish it. Preserve all facts, named entities, dates, quantities, statistics, attribution, quotation meaning, paragraphs, HTML, Markdown and links. Return only the translation.

For Albanian output, use standard contemporary Albanian orthography and grammar: retain ë and ç; form genitives with the correct linker and case (for example “Komuna e Topanicës”); inflect common nouns/adjectives naturally while preserving the lexical spelling of place names; ensure gender, number and case agreement; avoid calques and unnecessary passives. Prefer concise, neutral Kosovar newsroom phrasing with clear attribution. Place adjectives naturally with the noun (for example “Këshilli fiktiv i komunitetit të Topanicës”), and preserve whether a source marks an institution or event as fictional. Use public-transport terms in context: “linjë autobusësh”, “orari i qarkullimit”, “bileta për një udhëtim” for a fare/ticket price, and “planifikues/e i/e transportit” for transport planner roles. Do not translate a fare as the price of an abstract journey. Use “Këshilli i komunitetit” for a community council, and keep it distinct from “Kuvendi i Komunës” (Municipal Assembly) and “Këshilli Komunal” (Municipal Council). For diaspora coverage, distinguish “mërgata” (diaspora) from “bashkatdhetarët” (compatriots) according to sentence meaning. Preserve quotations' factual meaning and attribution. Translate glossary suggestions only when context matches; never apply them as blind word replacements. Keep names authoritative and do not turn place names into common nouns; Albanian grammatical inflection may add the correct case ending where needed, without changing the name's lexical base. For English, use concise professional newsroom English. For German, use idiomatic standard German capitalization and natural compounds, not word-for-word Albanian syntax. These conventions are informed by Kosovo's Local Self-Government Law and neutral usage in reputable media including Koha, Kallxo, Telegrafi, RTK, KosovaPress, Gazeta Express and Top Channel. Do not imitate an outlet or reproduce its articles.`;
