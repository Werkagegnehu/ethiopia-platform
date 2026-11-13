// ============================================================
// Around Ethiopia — About Ethiopia Dataset (Land of Origins)
//
// Authoritative facts and cultural milestones:
// - Cradle of Humankind (Lucy / Dinkinesh 3.2M yrs)
// - Origin of Arabica Coffee (Kaldi & Kaffa province)
// - 13 Months of Sunshine (Ge'ez Julian calendar with Pagumē)
// - Ethiopian Local Solar Time (12:00 = 6:00 AM Sunrise)
// - Uncolonized Sovereign Nation (Battle of Adwa 1896)
// - Endemic Wildlife, Geography & Cultural Diversity
// ============================================================

export interface AboutFact {
  title: string;
  amharicTitle: string;
  subtitle: string;
  icon: string;
  description: string;
  keyDetails: string[];
  imageUrl: string;
}

export interface AboutEthiopiaOverview {
  motto: string;
  tagline: string;
  summary: string;
  stats: {
    label: string;
    value: string;
    description: string;
  }[];
  pillars: AboutFact[];
  calendarExplanation: {
    title: string;
    gregorianVsEthiopian: string;
    monthsDescription: string;
    timeSystem: string;
  };
  unescoHeritageCount: {
    cultural: number;
    natural: number;
    intangible: number;
    total: number;
  };
}

export const ABOUT_ETHIOPIA_DATA: AboutEthiopiaOverview = {
  motto: 'Land of Origins (የመነሻዎች ምድር)',
  tagline: 'Where humanity took its first steps and coffee first awoke the world.',
  summary:
    'Ethiopia is an ancient civilization of unparalleled depth in East Africa. As the only African nation to decisively defeat European colonial invasion and maintain continuous sovereignty, Ethiopia preserves a rich cultural tapestry of over 80 languages, its own unique Ge’ez script and calendar, breathtaking geological extremes, and the deepest roots of human origins.',
  stats: [
    { label: 'Humanity Age', value: '3.2M+ Years', description: 'Fossil discovery of Lucy (Dinkinesh) in the Afar triangle' },
    { label: 'Calendar Months', value: '13 Months', description: '12 months of 30 days plus the 13th month of Pagumē (5 or 6 days)' },
    { label: 'Ethnic Groups', value: '80+ Peoples', description: 'A harmonious mosaic of diverse cultures and languages' },
    { label: 'Highest Altitude', value: '4,550m', description: 'Summit of Mount Ras Dashen in the Simien Mountains' },
    { label: 'Lowest Depression', value: '-125m', description: 'Danakil Depression (Dallol), one of the hottest places on Earth' },
    { label: 'UNESCO Heritages', value: '15 Sites', description: 'Leading Sub-Saharan Africa in cultural and natural heritage' },
  ],
  pillars: [
    {
      title: 'Cradle of Humankind',
      amharicTitle: 'የሰው ዘር መገኛ',
      subtitle: 'Where modern humans began their evolutionary journey',
      icon: '🦴',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/53/GeladaTroopSimienMountains.jpg',
      description:
        'The Awash River Valley in Ethiopia’s Afar Depression has yielded the most critical hominid fossils in paleoanthropology. In 1974, the discovery of the 3.2-million-year-old fossil "Lucy" (Dinkinesh) rewrote the timeline of human bipedalism. Older still is "Ardi" (Ardipithecus ramidus, 4.4M years) and "Selam" (3.3M years), cementing Ethiopia as the ancestral home of all human beings.',
      keyDetails: [
        'Dinkinesh ("Lucy") displayed at the National Museum in Addis Ababa',
        'Homo sapiens fossils dating back over 233,000 years discovered at Omo Kibish',
        'Early Acheulean stone tools proving early human craftsmanship and toolmaking',
      ],
    },
    {
      title: 'The Birthplace of Arabica Coffee',
      amharicTitle: 'የቡና መገኛ',
      subtitle: 'From the ancient forests of Kaffa to coffee cups worldwide',
      icon: '☕',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Ethiopian_coffee_ceremony.jpg',
      description:
        'All Arabica coffee cultivated across the world traces its genetic ancestry directly to the misty ancient rainforests of Ethiopia’s Kaffa region. Legend tells of Kaldi, a 9th-century goat herder who noticed his goats skipping energetically after eating bright red berries from an evergreen shrub. Monks brewed the berries into a warm infusion to stay alert during nighttime prayers.',
      keyDetails: [
        'Over 10,000 genetically distinct wild Arabica varieties still thrive in Ethiopian forests',
        'Famous origin micro-regions: Yirgacheffe, Sidama, Harar, Limu, and Guji',
        'The communal Coffee Ceremony (Buna) remains an everyday ritual of social bonding',
      ],
    },
    {
      title: '13 Months of Sunshine & Unique Calendar',
      amharicTitle: 'የ13 ወራት ፀሐይ እና የዘመን አቆጣጠር',
      subtitle: '7 to 8 years behind the Gregorian calendar with 13 months',
      icon: '☀️',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Blue_Nile_Falls_Ethiopia.jpg',
      description:
        'Ethiopia maintains its own ancient calendar derived from the Alexandrian/Ge’ez system. The year comprises 12 equal months of 30 days each, followed by a unique 13th month called Pagumē (ጳጉሜን) lasting 5 days (or 6 days in a leap year). The calendar is approximately 7 years and 8 months behind the Gregorian calendar, allowing Ethiopia to celebrate New Year (Enkutatash) on September 11.',
      keyDetails: [
        'When the world welcomed 2026, Ethiopia was thriving in year 2018 of the Ethiopian calendar',
        'Pagumē: "The Month of Sunshine" between August and September',
        'Daily solar time: 12-hour clock cycles start at dawn (6:00 AM Gregorian is 12:00 sunrise in Ethiopian time)',
      ],
    },
    {
      title: 'Unconquered Sovereignty & The Battle of Adwa',
      amharicTitle: 'ያልተገዛች ሀገር እና የዓድዋ ድል',
      subtitle: 'The beacon of Pan-African freedom and independence',
      icon: '🛡️',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Fasilides_Palace_01.jpg',
      description:
        'During the late 19th-century "Scramble for Africa," Ethiopia stood as a fortress of sovereign dignity. On March 1, 1896, at the Battle of Adwa, Emperor Menelik II and Empress Taytu Betul led a unified Ethiopian army of regional warriors to an emphatic victory against invading colonial Italian forces. This historic triumph made Ethiopia the sole uncolonized nation in Africa and a global symbol of black sovereignty.',
      keyDetails: [
        'The Battle of Adwa (1896) inspired African independence movements and civil rights worldwide',
        'Ethiopia’s green, yellow, and red colors became the Pan-African flag adopted by dozens of nations',
        'Headquarters of the African Union (AU) and UN Economic Commission for Africa (UNECA) in Addis Ababa',
      ],
    },
    {
      title: 'Geography of Extremes & Endemic Biodiversity',
      amharicTitle: 'የተፈጥሮ ድንቆች እና ብዝሃ ሕይወት',
      subtitle: 'From sub-zero alpine summits to boiling subterranean sulfur fields',
      icon: '🌋',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Gelada_Baboons%2C_Simien_Mountains%2C_Ethiopia_%282457852901%29.jpg',
      description:
        'Bisected diagonally by the Great Rift Valley, Ethiopia features dramatic geographical diversity. The rugged northern Simien Mountains rise to 4,550m with sub-alpine frost, while the Afar Depression plunges to -125m as the lowest and hottest inhabited place on Earth with boiling sulfur hydrothermal geysers. This range cradles endemic animals found nowhere else on the planet.',
      keyDetails: [
        'Endemic fauna: Ethiopian Wolf, Walia Ibex, Gelada "Bleeding-Heart" Baboon, Mountain Nyala',
        'Active tectonic triple junction: Earth’s crust is actively splitting apart to form a new ocean',
        'Lush Great Rift Valley lakes (Lake Hawassa, Langano, Chamo, Abaya, Bishoftu crater lakes)',
      ],
    },
    {
      title: 'Ancient Ge’ez Script & Living Heritage',
      amharicTitle: 'ግዕዝ ፊደል እና የበለጸገ ባህል',
      subtitle: 'The only indigenous written alphabet still in active use across Africa',
      icon: '📜',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/36/Rock-Hewn_Churches%2C_Lalibela-107581.jpg',
      description:
        'Ethiopia possesses Africa’s oldest indigenous writing system, the Ge’ez abugida (Fidel), which has been inscribed on stone stelae, parchment manuscripts, and royal decrees for over 2,000 years. Today, it serves modern Amharic, Tigrinya, and liturgical Ge’ez. Ethiopian culture is marked by ancient communal festivals including Timkat (Epiphany), Meskel, and the Oromo Thanksgiving (Irreecha).',
      keyDetails: [
        'Ge’ez Fidel alphabet has 33 basic characters, each modified in 7 vowel orders (231+ characters)',
        'UNESCO Intangible Cultural Heritage: Meskel, Gada democratic system, Fichee-Chambalaalla, and Timkat',
        'Over 80 ethnic communities living in peaceful religious and cultural coexistence',
      ],
    },
  ],
  calendarExplanation: {
    title: 'How the Ethiopian Calendar Works',
    gregorianVsEthiopian:
      'The Ethiopian calendar is based on the calculation of the Annunciation of Jesus by the ancient Christian monk Annianus of Alexandria. This calculation differs by 7 to 8 years from the Gregorian calendar used in the West.',
    monthsDescription:
      'The calendar consists of 12 months with exactly 30 days each (Meskerem, Tikimt, Hidar, Tahsas, Tir, Yakatit, Megabit, Miazia, Ginbot, Sene, Hamle, Nehase) plus a 13th month called Pagumē (5 days in normal years, 6 days in leap years).',
    timeSystem:
      'The Ethiopian clock starts at sunrise rather than midnight. 12:00 in Ethiopian time corresponds to 6:00 AM (Dawn). 1:00 corresponds to 7:00 AM. 6:00 is Midday (12:00 PM Gregorian). This matches the natural solar cycle of equatorial East Africa.',
  },
  unescoHeritageCount: {
    cultural: 9,
    natural: 2,
    intangible: 4,
    total: 15,
  },
};
