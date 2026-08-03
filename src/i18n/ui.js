// Static site-chrome text (nav, headings, artist statement, labels).
// Series/painting titles and descriptions are separate — see src/lib/series.js —
// since those come from the artist's own folders/filenames, not this dictionary.
//
// NOTE: the "hu" strings for hero.titleLines, hero.sub, about.paragraphs and
// footer are a first-pass machine translation, not the artist's own voice —
// worth a native read-through before treating them as final, especially the
// hero tagline and statement.
export const locales = ['en', 'hu'];
export const defaultLocale = 'en';

// Home path for a given language — the default locale is unprefixed.
export function localeHome(lang) {
  return lang === defaultLocale ? '/' : `/${lang}/`;
}

export function otherLocale(lang) {
  return locales.find((l) => l !== lang) || defaultLocale;
}

// Language codes for the switcher link — these are the same regardless of
// which language you're currently reading, so they live outside the
// per-language dictionary below.
export const localeLabel = { en: 'EN', hu: 'HU' };

const ui = {
  en: {
    nav: { work: 'Work', series: 'Series', statement: 'Statement', contact: 'Contact' },
    hero: {
      eyebrow: 'Oil on canvas',
      titleLines: ['the face', 'you keep', 'underneath'],
      sub: 'A study of masks, doubles, and the porcelain thing that answers when you knock.',
      scrollCue: 'Scroll to work',
    },
    work: {
      heading: 'Selected Work',
      empty: 'Selected pieces will appear here once a series has photos — see public/images/series/README.txt.',
    },
    series: {
      heading: 'Series',
      empty: 'Series will appear here — add a folder under public/images/series/ to publish one.',
      comingSoon: 'Coming soon',
      count: (n) => `${n} ${n === 1 ? 'piece' : 'pieces'}`,
      allSeries: '← All Series',
      noPieces: 'No pieces uploaded yet for this series.',
    },
    about: {
      heading: 'Statement',
      paragraphs: [
        "I paint the moment a face stops being certain of itself — where a mask lifts and it isn't clear which layer was the lie. Hair that keeps growing past where the skull ends. Hands that hold a second face up to the light like they're checking it still fits.",
        "The women in these paintings are never quite alone: a double waits behind the eyes, a doll's face floats free of its body, a porcelain shell is pried away to reveal not skin but another shell. I'm interested in identity as something worn rather than owned — assembled, adjusted, occasionally taken off.",
        'Working in oil lets the flesh stay wet-looking even where it shouldn\'t — a bruise-blue, a wound-red — so the grotesque and the beautiful never fully separate.',
      ],
    },
    contact: {
      heading: 'Contact',
      line: 'For inquiries, commissions, or exhibitions —',
    },
    footer: (year) => `© ${year} Vass Gergő. All faces reserved.`,
  },
  hu: {
    nav: { work: 'Munkák', series: 'Sorozatok', statement: 'Bemutatkozás', contact: 'Kapcsolat' },
    hero: {
      eyebrow: 'Olaj, vászon',
      titleLines: ['az arc,', 'amit magadban', 'hordasz'],
      sub: 'Maszkokról, hasonmásokról, és arról a porcelán dologról, ami válaszol, amikor kopogtatsz.',
      scrollCue: 'Görgetés a munkákhoz',
    },
    work: {
      heading: 'Válogatott Munkák',
      empty: 'A válogatott képek itt jelennek meg, amint egy sorozathoz fotók kerülnek fel — lásd: public/images/series/README.txt.',
    },
    series: {
      heading: 'Sorozatok',
      empty: 'A sorozatok itt jelennek meg — hozz létre egy mappát a public/images/series/ alatt egy új sorozat közzétételéhez.',
      comingSoon: 'Hamarosan',
      count: (n) => `${n} kép`,
      allSeries: '← Összes sorozat',
      noPieces: 'Ehhez a sorozathoz még nem töltöttek fel képet.',
    },
    about: {
      heading: 'Bemutatkozás',
      paragraphs: [
        'Azt a pillanatot festem, amikor egy arc elveszti a bizonyosságát önmagában — amikor egy maszk megemelkedik, és már nem világos, melyik réteg volt a hazugság. Haj, ami tovább nő ott, ahol a koponyának már véget kellene érnie. Kezek, amik egy második arcot tartanak a fény felé, mintha ellenőriznék, hogy még mindig illeszkedik-e.',
        'A nők ezeken a festményeken sosem igazán vannak egyedül: egy hasonmás vár a szemük mögött, egy babaarc szabadon lebeg a testétől, egy porcelán héjat feltörnek, hogy ne bőrt, hanem egy másik héjat találjanak alatta. Engem az identitás mint valami hordott, nem birtokolt dolog érdekel — összerakott, igazított, néha levetett.',
        'Az olajfestés lehetővé teszi, hogy a hús nedvesnek tűnjön ott is, ahol nem kellene — egy zúzódás-kék, egy seb-vörös —, így a groteszk és a szép sosem válik el egymástól teljesen.',
      ],
    },
    contact: {
      heading: 'Kapcsolat',
      line: 'Megkeresések, megbízások vagy kiállítások ügyében —',
    },
    footer: (year) => `© ${year} Vass Gergő. Minden arc fenntartva.`,
  },
};

export function t(lang) {
  return ui[lang] || ui[defaultLocale];
}
