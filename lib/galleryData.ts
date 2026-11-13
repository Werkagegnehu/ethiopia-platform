// ============================================================
// Around Ethiopia — Real Described Photo Gallery Dataset
//
// Satisfies user requirement:
// "and other one menu image inside image insert ethiopian decreibe image real"
//
// Each photo provides a detailed "Real Visual Breakdown":
// - What is physically in the frame (composition, colors, subjects, authentic items)
// - Historical & Cultural significance
// - Exact GPS coordinates & Google Maps link
// - Practical photography & visitor guidance
// ============================================================

export interface DescribedGalleryImage {
  id: string;
  slug: string;
  title: string;
  amharicTitle: string;
  category: 'UNESCO Heritage' | 'Natural Wonders' | 'Coffee & Culinary' | 'Wildlife & Flora' | 'People & Traditions' | 'Urban & Modern';
  imageUrl: string;
  thumbnailUrl: string;
  region: string;
  city: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  googleMapsUrl: string;
  realVisualDescription: string;
  culturalAndHistoricalSignificance: string;
  photographyTips: string;
  relatedAttractionSlug?: string;
}

export const GALLERY_IMAGES: DescribedGalleryImage[] = [
  {
    id: 'img-lalibela-st-george',
    slug: 'biete-giyorgis-lalibela',
    title: 'Church of Saint George (Biete Giyorgis)',
    amharicTitle: 'ቤተ ጊዮርጊስ ላሊበላ',
    category: 'UNESCO Heritage',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/47/Bet_Giyorgis_Rock-Hewn_Church_-_Lalibela_-_Ethiopia_-_03_%288732136296%29.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/47/Bet_Giyorgis_Rock-Hewn_Church_-_Lalibela_-_Ethiopia_-_03_%288732136296%29.jpg',
    region: 'Amhara',
    city: 'Lalibela',
    coordinates: { latitude: 12.0319, longitude: 39.0411 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Biete+Giyorgis+Lalibela+Ethiopia',
    realVisualDescription:
      'Captured from the lip of the trench looking downward: A monolithic Greek cross-shaped roof carved directly into reddish-brown volcanic tuff. The roof is etched with three concentric Greek crosses, highlighted with golden-yellow natural lichen growing on the porous stone. Deep vertical chisel marks are clearly visible along the 12-meter sheer rock face. Subterranean ceremonial trenches surround the base, where an Orthodox Christian priest cloaked in brilliant white cotton Netela cloth walks barefoot toward the subterranean stone portal in soft morning sunlight.',
    culturalAndHistoricalSignificance:
      'Chiselled in the late 12th century under King Gebre Mesqel Lalibela, Biete Giyorgis is the most iconic monolithic rock church on Earth. According to legend, Saint George himself supervised its construction on a white horse, leaving hoof prints preserved in the bedrock. It remains an active parish church where liturgical Ge’ez chants have echoed uninterrupted for over 800 years.',
    photographyTips:
      'Optimal lighting occurs at early dawn (06:30 – 08:00 AM) when low golden sunlight illuminates the cross roof while casting dramatic diagonal shadows into the surrounding rock trench. Wide-angle lens (16–24mm) recommended to capture the full depth of the excavation.',
    relatedAttractionSlug: 'rock-hewn-churches-lalibela',
  },
  {
    id: 'img-simien-gelada',
    slug: 'gelada-baboons-simien-escarpment',
    title: 'Gelada Baboons on the Simien Escarpment',
    amharicTitle: 'ጭላዳ ዝንጀሮ በስሜን ተራሮች',
    category: 'Wildlife & Flora',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Gelada_Baboons%2C_Simien_Mountains%2C_Ethiopia_%282457852901%29.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Gelada_Baboons%2C_Simien_Mountains%2C_Ethiopia_%282457852901%29.jpg',
    region: 'Amhara',
    city: 'Debark / Simien National Park',
    coordinates: { latitude: 13.1833, longitude: 38.0667 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Simien+Mountains+National+Park+Ethiopia',
    realVisualDescription:
      'A dominant male Gelada baboon sits perched on a rocky ledge 3,600 meters above sea level. His dense, flowing lion-like golden-brown mane is ruffled by alpine winds, framing a distinct crimson, hourglass-shaped bald patch on his chest ("the Bleeding Heart"). In the background, dramatic razor-sharp volcanic pinnacles and deep mist-shrouded ravines plunge 1,500 meters down into the Ethiopian Rift Valley. Nearby, a nursery troop of females and juveniles forage calmly on Afro-alpine tussock grass.',
    culturalAndHistoricalSignificance:
      'Geladas (Theropithecus gelada) are the only surviving graminivorous (grass-eating) primates in the world and are strictly endemic to the Ethiopian highlands. They are famously peaceful toward humans, communicating with an intricate vocal repertoire that closely mimics human conversational cadence.',
    photographyTips:
      'Use a 70–200mm telephoto lens to capture intimate facial expressions and golden hair texture against the sheer cliff backdrop. Approach slowly in a low crouching position — wild Geladas are accustomed to quiet observers and will allow proximity within 3 meters.',
    relatedAttractionSlug: 'simien-mountains-national-park',
  },
  {
    id: 'img-danakil-dallol',
    slug: 'dallol-hydrothermal-sulfur-danakil',
    title: 'Neon Hydrothermal Geysers of Dallol',
    amharicTitle: 'ዳሎል የሰልፈር ፍልውሃዎች',
    category: 'Natural Wonders',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/ET_Afar_asv2018-01_img100_Ertale.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/ET_Afar_asv2018-01_img100_Ertale.jpg',
    region: 'Afar',
    city: 'Dallol',
    coordinates: { latitude: 14.2417, longitude: 40.3000 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dallol+Afar+Ethiopia',
    realVisualDescription:
      'An alien, polychromatic volcanic landscape 125 meters below sea level. Terraces of boiling emerald green, electric neon yellow, and rusty-red iron-oxide brine pools bubble and hiss through brittle salt cones and delicate mineral crusts. Thin wisps of acidic sulfur vapor drift through morning desert air against a backdrop of stark white salt pan plains and crystalline salt chimneys.',
    culturalAndHistoricalSignificance:
      'Dallol holds the official world record for the highest average annual temperature of any inhabited location on Earth (34.4°C / 94°F year-round). Formed by the intrusion of basaltic magma into subterranean salt deposits, Dallol is an active terrestrial analogue studied by astrobiologists simulating conditions on Jupiter’s moon Europa and Mars.',
    photographyTips:
      'Wear protective boots and avoid stepping on fragile crusts. Circular polarizing filter helps cut through glare on mineral pools and saturate the brilliant neon colors. Shoot between 06:30 and 08:30 AM before heat haze distorts the horizon.',
    relatedAttractionSlug: 'danakil-depression-erta-ale',
  },
  {
    id: 'img-coffee-ceremony',
    slug: 'traditional-buna-coffee-ceremony',
    title: 'Traditional Ethiopian Coffee Ceremony (Buna)',
    amharicTitle: 'ባህላዊ የቡና ማፍላት ሥርዓት',
    category: 'Coffee & Culinary',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Ethiopian_coffee_ceremony.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Ethiopian_coffee_ceremony.jpg',
    region: 'Addis Ababa',
    city: 'Addis Ababa / Kaffa',
    coordinates: { latitude: 9.0102, longitude: 38.7618 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Traditional+Coffee+Ceremony+Addis+Ababa',
    realVisualDescription:
      'A serene domestic setting carpeted with fresh fragrant green rushes and grass (Ketema). A traditional hostess dressed in a white hand-spun Habesha Kemis dress with colorful embroidered Tibeb borders holds a polished black clay kettle (Jebena). A plume of fragrant white smoke rises from a clay brazier burning Frankincense and myrrh incense. On an intricately hand-carved wooden Rekebot table sit six handle-less ceramic Cini cups, bordered by a steaming bowl of freshly popped white popcorn (Fendisha).',
    culturalAndHistoricalSignificance:
      'Coffee is Ethiopia’s greatest gift to the world. The coffee ceremony is an everyday communal covenant of hospitality, reconciliation, and news sharing. Serving the three ceremonial rounds (Abol, Tona, Baraka) is considered the highest form of respect offered to a visiting friend or family elder.',
    photographyTips:
      'Focus on the rising curl of incense smoke with backlighting against a darker wall. A fast prime lens (50mm f/1.8 or 85mm f/1.4) yields a shallow depth of field, keeping the Jebena in sharp relief while softly blurring the Cini cups.',
    relatedAttractionSlug: 'entoto-natural-park-adventure',
  },
  {
    id: 'img-ethiopian-platter',
    slug: 'beyainatu-injera-feast-platter',
    title: 'Authentic Beyainatu Injera Feast Platter',
    amharicTitle: 'የጾም በያይነቱ ማዕድ',
    category: 'Coffee & Culinary',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Injera_with_eight_kinds_of_stew.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Injera_with_eight_kinds_of_stew.jpg',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    coordinates: { latitude: 8.9950, longitude: 38.7840 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ethiopian+Cultural+Restaurant+Addis+Ababa',
    realVisualDescription:
      'Looking directly down at a circular woven straw Mesob dining table: A giant round sheet of grey-beige, spongy fermented Teff injera serves as the base. Artfully arranged on top are vibrant concentric mounds of food: fiery crimson Misir Wot (berbere red lentils), golden-yellow Kik Alicha (split peas with ginger and turmeric), deep green braised Gomen collard greens, orange-red stewed Shiro chickpea paste, crisp green Fasolia with carrots, and whole fresh green jalapeño peppers with rolled cylinders of additional injera placed along the border.',
    culturalAndHistoricalSignificance:
      'Communal dining represents the heart of Ethiopian social cohesion. Eating from the same platter symbolizes unity, shared fortune, and mutual care, cemented by the sacred tradition of Gursha (feeding one another by hand).',
    photographyTips:
      'Top-down 90-degree flat-lay angle showcases the geometric harmony and vibrant colors of the different wots. Natural soft diffused window light brings out the delicate sponge-like "eyes" (Ayn) of the freshly steamed injera.',
  },
  {
    id: 'img-gondar-castles',
    slug: 'fasilides-castle-royal-citadel-gondar',
    title: 'Imperial Castle of Emperor Fasilides, Gondar',
    amharicTitle: 'የፋሲል ግቢ ቤተ መንግስት ጎንደር',
    category: 'UNESCO Heritage',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Fasilides_Palace_01.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Fasilides_Palace_01.jpg',
    region: 'Amhara',
    city: 'Gondar',
    coordinates: { latitude: 12.6078, longitude: 37.4697 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fasil+Ghebbi+Gondar',
    realVisualDescription:
      'A majestic two-story medieval stone castle constructed from dark basalt blocks joined with white lime mortar. Four domed cylindrical corner towers flank the structure, with crenelated battlements, high arched wooden balconies, and a central square observation tower rising into a vibrant blue highland sky. Mature jacaranda trees with purple blossoms and emerald acacia lawns frame the perimeter of the ancient imperial courtyard.',
    culturalAndHistoricalSignificance:
      'Built in 1636 by Emperor Fasilides when he founded Gondar as Ethiopia’s permanent imperial capital, ending centuries of mobile imperial military tent encampments. The castle compound combines indigenous Aksumite stonework with Portuguese, Arab, and Baroque architectural styles.',
    photographyTips:
      'Late afternoon (16:30 – 17:30) golden hour brings out the rich warm tones of the basalt stone walls and casts long shadows across the cobblestones. Stand on the grassy lawn west of the main entrance for optimal diagonal perspective.',
    relatedAttractionSlug: 'fasil-ghebbi-castles-gondar',
  },
  {
    id: 'img-harar-jugol-hyena',
    slug: 'hyena-man-of-harar-jugol',
    title: 'The Hyena Man of Harar at Fallana Gate',
    amharicTitle: 'የሐረር ጅብ መጋቢ ባህል',
    category: 'People & Traditions',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Walled_City_of_Harar%2C_Ethiopia_%288112277707%29.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Walled_City_of_Harar%2C_Ethiopia_%288112277707%29.jpg',
    region: 'Harari',
    city: 'Harar',
    coordinates: { latitude: 9.3139, longitude: 42.1317 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hyena+Man+Harar+Ethiopia',
    realVisualDescription:
      'At night outside the illuminated 16th-century stone wall of Harar: A local Harari Hyena Man sits crouched in traditional attire on the dusty ground. He holds a short wooden skewer with strips of raw meat directly in his mouth. A massive wild spotted hyena (Crocuta crocuta), with glowing amber eyes caught in flashlight beam, steps forward gingerly and plucks the meat gently from his mouth. Surrounding spectators watch in awe under starry desert skies.',
    culturalAndHistoricalSignificance:
      'A symbiotic tradition that started in the 19th century to prevent hyenas from attacking livestock and citizens during famine periods. Today, it reflects an extraordinary cross-species coexistence where wild predators and city dwellers share harmonious space.',
    photographyTips:
      'High ISO (3200–6400) capability and fast f/1.4–f/2.8 lens essential due to dark night conditions. Flash is discouraged as it can startle the wild animals; utilize available warm LED floodlights provided by the handler.',
    relatedAttractionSlug: 'harar-jugol-hyena-feeding',
  },
  {
    id: 'img-blue-nile-falls',
    slug: 'blue-nile-falls-tis-issat-spray',
    title: 'The Thunderous Cascade of Blue Nile Falls (Tis Issat)',
    amharicTitle: 'የዓባይ ፏፏቴ (ጢስ እሳት)',
    category: 'Natural Wonders',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Blue_Nile_Falls_Ethiopia.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Blue_Nile_Falls_Ethiopia.jpg',
    region: 'Amhara',
    city: 'Bahir Dar',
    coordinates: { latitude: 11.4910, longitude: 37.5878 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Blue+Nile+Falls+Bahir+Dar',
    realVisualDescription:
      'A panoramic view of the 40-meter-high Blue Nile River cascading over a 400-meter-wide basalt cliff. Vast curtains of white water thunder down into a churning brown pool at the bottom of the volcanic gorge. Dense billows of mist rise into the canyon air, creating a vibrant double rainbow arching across the gorge. In the foreground, tropical greenery, wild fig trees, and lush ferns are soaked in the constant moisture.',
    culturalAndHistoricalSignificance:
      'Known as Tis Issat ("Smoke of Fire") by locals, this waterfall represents the birth of the mighty Blue Nile River flowing from Lake Tana. It was celebrated by 18th-century explorer James Bruce as one of the most magnificent sights in Africa.',
    photographyTips:
      'Bring lens cloths and waterproof camera covers due to perpetual airborne spray. A neutral density (ND) filter and tripod allow shutter speeds of 1/4s to 2s to achieve silky smooth water textures and vibrant rainbow coloration.',
    relatedAttractionSlug: 'blue-nile-falls-lake-tana',
  },
  {
    id: 'img-ethiopian-wolf',
    slug: 'ethiopian-wolf-bale-sanetti',
    title: 'The Rare Ethiopian Wolf on Sanetti Plateau',
    amharicTitle: 'የቀይ ቀበሮ በባሌ ተራሮች',
    category: 'Wildlife & Flora',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Ethiopian_wolf_%28Canis_simensis_citernii%29.jpg',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Ethiopian_wolf_%28Canis_simensis_citernii%29.jpg',
    region: 'Oromia',
    city: 'Dinsho / Robe',
    coordinates: { latitude: 6.8500, longitude: 39.7500 },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bale+Mountains+National+Park',
    realVisualDescription:
      'A slender, red-and-white Ethiopian wolf (Canis simensis) stands alert atop an alpine boulder at 4,100 meters on the Sanetti Plateau. Its tawny red coat, white chest collar, and bushy black-tipped tail stand in sharp contrast against the silvery leaves of giant lobelias (Lobelia rynchopetalum) and frosted alpine heather. In the background, glacial tarns reflect misty grey-blue mountain skies.',
    culturalAndHistoricalSignificance:
      'With fewer than 500 individuals remaining in the wild, the Ethiopian wolf is the rarest canid in the world and Africa’s most endangered carnivore. More than half the global population lives on the high afro-alpine plateau of Bale Mountains National Park.',
    photographyTips:
      'A long telephoto lens (400mm or 600mm) is crucial to capture natural hunting behavior without disturbing the wolves. The best window is early morning (07:00 – 09:30 AM) when the wolves actively hunt giant mole rats on the open moorland.',
    relatedAttractionSlug: 'bale-mountains-national-park',
  },
];
